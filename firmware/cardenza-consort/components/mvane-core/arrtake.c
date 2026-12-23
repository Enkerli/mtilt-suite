/* SPDX-License-Identifier: GPL-3.0-only */
/* A recording arranged for a section: see arrtake.h */
#include "arrtake.h"
#include "chord_dict.h"
#include "port.h"

#define AT_OPEN 0xFFFFFFFFu
#define AT_DT(w) ((w) >> 24)
#define AT_ST(w) (((w) >> 16) & 0xFFu)
#define AT_D1(w) (((w) >> 8) & 0x7Fu)
#define AT_D2(w) ((w) & 0x7Fu)
#define AT_GAP(w) (((w) >> 24) << 16 | ((w) & 0xFFFFu))

/* ------------------------------------------------------------ chords --- */
static uint16_t rot12(uint16_t m, unsigned by)   /* pitch class p to p - by */
{
    by %= 12u;
    return (uint16_t)((m >> by | m << (12u - by)) & 0xFFFu);
}
static int quality_of(uint16_t m)                /* the dictionary is sorted by mask */
{
    int lo = 0, hi = (int)CHORD_NQUALITIES - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (CHORD_QUALITIES[mid].mask == m)
            return mid;
        if (CHORD_QUALITIES[mid].mask < m)
            lo = mid + 1;
        else
            hi = mid - 1;
    }
    return -1;
}
uint16_t art_quality_mask(unsigned q) { return q < CHORD_NQUALITIES ? CHORD_QUALITIES[q].mask : 0; }

/* detectChordFromPcs. Its exact match sorts the roots that fit by the quality's size (the same for all: the set's)
 * and then by root, so the lowest root wins. Its subset match drops one pitch class at a time (never the root; the
 * set rotated to the root and sorted, so the lowest interval first) and sorts by extra notes (always one), the size
 * (always one fewer), then the root, stably: the lowest root, and for it the first pitch class dropped, the lowest
 * above the root. The order the notes were heard in changes nothing */
int art_detect(const uint8_t *pcs, unsigned n, uint8_t *root)
{
    uint16_t set = 0;
    unsigned r, skip;
    int q;
    for (r = 0; r < n; r++)
        set = (uint16_t)(set | 1u << (pcs[r] % 12u));
    if (n < 2)
        return -1;
    for (r = 0; r < 12u; r++)
        if ((q = quality_of(rot12(set, r))) >= 0)
            return *root = (uint8_t)r, q;
    if (n < 3)
        return -1;
    for (r = 0; r < 12u; r++) {
        uint16_t m = rot12(set, r);
        if (!(m & 1u))
            continue;                    /* the root must be in the set */
        for (skip = 1; skip < 12u; skip++)
            if (m >> skip & 1u && (q = quality_of((uint16_t)(m & ~(1u << skip)))) >= 0)
                return *root = (uint8_t)r, q;
    }
    return -1;
}

/* ------------------------------------------------------------- split --- */
int art_split(art_take *a, const rec_take *take, uint32_t beat_ms, art_raw *raw)
{
    uint32_t t = 0, end = 0, span, t0, i;
    unsigned n = 0, g, j, nunder = 0;
    int last = -1, full = 0;
    struct { uint8_t root, q; uint16_t extras; } key[ART_MAX_FRAMES];
    uint16_t nids = 0;
    mvane_zero(a, sizeof *a);
    a->beat_ms = beat_ms ? beat_ms : 500u;
    a->first_ch = 0xFFu;
    /* the notes, in the order they start (the player's order: the prefix first, at time 0) */
    for (i = 0; i < take->count; i++) {
        uint32_t w = rec_word(take, i), st = AT_ST(w), kind = st & 0xF0u;
        t += st == REC_TIME ? AT_GAP(w) : AT_DT(w);
        if (st == REC_TIME)
            continue;
        if (kind == 0x90u && AT_D2(w)) {
            if (n >= ART_MAX_ONS) {
                a->lost = 1;
                continue;
            }
            raw[n].start = t, raw[n].dur = AT_OPEN, raw[n].pitch = (uint8_t)AT_D1(w), raw[n].vel = (uint8_t)AT_D2(w);
            raw[n].ch = (uint8_t)(st & 15u), raw[n].cls = ART_UNDER;
            n++;
        } else if (kind == 0x80u || kind == 0x90u) {
            for (j = n; j-- > 0;)
                if (raw[j].dur == AT_OPEN && raw[j].ch == (st & 15u) && raw[j].pitch == AT_D1(w)) {
                    raw[j].dur = t - raw[j].start ? t - raw[j].start : 1u;
                    break;
                }
        }
    }
    end = t > take->duration_ms ? t : take->duration_ms;
    for (j = 0; j < n; j++)
        if (raw[j].dur == AT_OPEN)
            raw[j].dur = end - raw[j].start ? end - raw[j].start : 1u;
    a->nons = (uint16_t)n;

    /* the line: an onset's highest note, above the notes under still sounding, and, below the line note sounding,
     * only when that one ends right after (legato) */
    for (g = 0; g < n;) {
        unsigned h = g, top = g, is_line = 1;
        while (h < n && raw[h].start - raw[g].start < ART_ONSET_MS) {
            if (raw[h].pitch > raw[top].pitch)
                top = h;
            h++;
        }
        if (full) {
            for (j = g; j < h; j++)
                raw[j].cls = ART_PASS;
            g = h;
            continue;
        }
        for (j = 0; j < g && is_line; j++)
            if (raw[j].cls == ART_UNDER && raw[j].start + raw[j].dur > raw[top].start && raw[j].pitch >= raw[top].pitch)
                is_line = 0;
        if (is_line && last >= 0 && raw[top].pitch < raw[last].pitch &&
            raw[last].start + raw[last].dur > raw[top].start + ART_LEGATO_MS)
            is_line = 0;
        if (is_line && a->nline >= ART_MAX_LINE) {
            full = 1, a->lost = 1;
            continue;                    /* (this onset again: passed as it was) */
        }
        if (is_line) {
            arr_note *ln = &a->line[a->nline];
            raw[top].cls = (uint8_t)(a->nline + 1u);
            ln->start = raw[top].start, ln->dur = raw[top].dur, ln->pitch = raw[top].pitch, ln->vel = raw[top].vel;
            if (a->first_ch == 0xFFu)
                a->first_ch = raw[top].ch;
            a->nline++;
            last = (int)top;
        }
        g = h;
    }
    for (j = 0; j < n; j++)
        a->on_cls[j] = raw[j].cls;
    for (j = 0; j + 1u < a->nline; j++)          /* each cut where the next starts */
        if (a->line[j].start + a->line[j].dur > a->line[j + 1].start)
            a->line[j].dur = a->line[j + 1].start - a->line[j].start;
    if (!a->nline)
        return ART_ERR_NO_LINE;

    /* the chords: the notes under, two beats at a time, up to the arrangement's end */
    end = 0;
    for (j = 0; j < n; j++)
        if (raw[j].cls != ART_PASS) {
            if (raw[j].start + raw[j].dur > end)
                end = raw[j].start + raw[j].dur;
            nunder += raw[j].cls == ART_UNDER;
        }
    if (nunder < 3u)
        return ART_ERR_NO_CHORDS;
    span = 2u * a->beat_ms;
    for (t0 = 0; t0 < end; t0 += span) {
        uint8_t pcs[12], root = 0;
        unsigned np = 0;
        uint16_t seen = 0;
        int q;
        arr_frame *prev = a->nframes ? &a->frame[a->nframes - 1u] : 0;
        for (j = 0; j < n; j++) {
            uint32_t lo = raw[j].start > t0 ? raw[j].start : t0, e = raw[j].start + raw[j].dur;
            uint32_t hi = e < t0 + span ? e : t0 + span;
            /* (a note sounding in the span at all, for the suite; here, sounding in it for a quarter of it, or for
             * half of itself: a chord changed by hand a little late leaves no stray notes in the next span) */
            if (raw[j].cls == ART_UNDER && hi > lo && (4u * (hi - lo) >= span || 2u * (hi - lo) >= raw[j].dur)) {
                unsigned pc = raw[j].pitch % 12u;
                if (!(seen >> pc & 1u))
                    seen = (uint16_t)(seen | 1u << pc), pcs[np++] = (uint8_t)pc;
            }
        }
        q = np >= 2u ? art_detect(pcs, np, &root) : -1;
        if (q >= 0) {
            uint16_t tmpl = rot12(CHORD_QUALITIES[q].mask, 12u - root), extras = (uint16_t)(seen & ~tmpl);
            unsigned f, k = a->nframes;
            if (prev && key[k - 1u].root == root && key[k - 1u].q == q && key[k - 1u].extras == extras) {
                prev->end = t0 + span;
                continue;
            }
            if (k >= ART_MAX_FRAMES) {
                prev->end = t0 + span, a->lost = 1;
                continue;
            }
            key[k].root = root, key[k].q = (uint8_t)q, key[k].extras = extras;
            a->frame[k].start = t0, a->frame[k].end = t0 + span;
            a->frame[k].chord.root = root, a->frame[k].chord.mask = tmpl;
            for (f = 0; f < k && !(key[f].root == root && key[f].q == q && key[f].extras == extras); f++)
                ;
            a->frame[k].chord.id = f < k ? a->frame[f].chord.id : nids++;
            a->nframes++;
        } else if (prev)
            prev->end = t0 + span;
    }
    if (!a->nframes)
        return ART_ERR_NO_CHORDS;
    a->frame[0].start = 0;
    return ART_OK;
}

/* ----------------------------------------------------------- arrange --- */
static int at_floordiv(int a, int b) { return a >= 0 ? a / b : -((-a + b - 1) / b); }

void art_begin(art_take *a, const arr_section *sec)
{
    unsigned i, li = 0;
    int lo = 127, hi = 0, shift = 0;
    a->section = sec;
    for (i = 0; i < sec->n; i++)
        if (sec->part[i].lead)
            li = i;
    for (i = 0; i < a->nline; i++) {             /* the suite's octaveFit, over the whole line (every chunk alike) */
        lo = a->line[i].pitch < lo ? a->line[i].pitch : lo;
        hi = a->line[i].pitch > hi ? a->line[i].pitch : hi;
    }
    if (a->nline && (lo < sec->part[li].lo || hi > sec->part[li].hi))
        shift = at_floordiv(sec->part[li].comf_lo + sec->part[li].comf_hi - lo - hi + 12, 24) * 12;
    a->shift = (int8_t)shift;
    a->chunks = (uint8_t)((a->nline + ARR_MAX_NOTES - 1u) / ARR_MAX_NOTES);
    a->done = 0, a->nver = 0;
    mvane_zero(a->features, sizeof a->features);
    mvane_zero(a->cost, sizeof a->cost);
    for (i = 0; i < ART_VERSIONS; i++)
        a->lean[i] = ARR_NTECH;
}

int art_step(art_take *a, const float *weights, uint32_t seed, arr_scratch *s, arr_result r[ART_VERSIONS])
{
    arr_note mel[ARR_MAX_NOTES];
    arr_options o;
    uint8_t lean[ART_VERSIONS];
    const arr_section *sec = a->section;
    unsigned c = a->done, i0 = c * ARR_MAX_NOTES, m, j, v, p, f, nv, li = 0;
    if (c >= a->chunks)
        return 0;
    m = a->nline - i0 < ARR_MAX_NOTES ? a->nline - i0 : ARR_MAX_NOTES;
    for (p = 0; p < sec->n; p++)
        if (sec->part[p].lead)
            li = p;
    for (j = 0; j < m; j++) {
        int x = a->line[i0 + j].pitch + a->shift;
        mel[j] = a->line[i0 + j];
        mel[j].pitch = (uint8_t)(x < 0 ? 0 : x > 127 ? 127 : x);
    }
    mvane_zero(&o, sizeof o);
    o.section = sec, o.weights = weights, o.no_fit_lead = 1;
    o.tpb = (uint16_t)(a->beat_ms > 0xFFFFu ? 0xFFFFu : a->beat_ms);
    nv = arr_versions(mel, m, a->frame, a->nframes, &o, ART_VERSIONS, seed, s, r, lean);
    for (v = 0; v < ART_VERSIONS; v++) {
        const arr_result *src = nv ? &r[v < nv ? v : 0] : 0;
        for (j = 0; j < m; j++) {
            int8_t *pt = a->pitch[v][i0 + j];
            for (p = 0; p < ARR_MAX_PARTS; p++)
                pt[p] = ARR_REST;
            if (src && j < src->n) {
                for (p = 0; p < sec->n; p++)
                    pt[p] = src->note[j].pitch[p];
                a->tied[v][i0 + j] = src->note[j].tied;
                a->tech[v][i0 + j] = src->note[j].tech;
                a->chord[v][i0 + j] = src->note[j].chord;
            } else {                             /* (nothing came of it: the lead alone) */
                unsigned fr = 0;
                pt[li] = (int8_t)mel[j].pitch;
                a->tied[v][i0 + j] = 0, a->tech[v][i0 + j] = ARR_T_UNISON;
                while (fr + 1u < a->nframes && a->frame[fr + 1u].start <= mel[j].start)
                    fr++;
                a->chord[v][i0 + j] = (uint8_t)fr;
            }
        }
        if (src) {
            for (f = 0; f < ARR_NFEAT; f++)
                a->features[v][f] += src->features[f];
            a->cost[v] += src->cost;
        }
        if (!c)
            a->lean[v] = v < nv ? lean[v] : (uint8_t)ARR_NTECH;
    }
    if (nv > a->nver)
        a->nver = (uint8_t)nv;
    if (!a->nver && c + 1u == a->chunks)
        a->nver = 1;
    a->done++;
    return a->done < a->chunks;
}

/* ------------------------------------------------------------- play --- */
void art_play_start(art_player *p, const art_take *a, unsigned ver)
{
    unsigned q;
    mvane_zero(p, sizeof *p);
    p->a = a;
    p->ver = (uint8_t)(ver < a->nver ? ver : 0u);
    p->cur = -1;
    p->line_ch = a->first_ch;
    for (q = 0; q < ARR_MAX_PARTS; q++)
        p->on[q] = ARR_REST;
}

void art_play_tune(art_player *p, const int_options *o, art_bend_fn bend) { p->tune = o, p->bend = bend, p->rd_ok = 0; }

static unsigned lead_of(const arr_section *sec)
{
    unsigned q, li = 0;
    for (q = 0; q < sec->n; q++)
        if (sec->part[q].lead)
            li = q;
    return li;
}
static void part_bend(art_player *p, unsigned q, art_emit_fn emit, void *ctx)   /* its note's offset, and the line's */
{
    float semis = p->cents[q] * 0.01f + (q == lead_of(p->a->section) ? p->line_bend : 0.0f);
    float x = 8192.0f + semis * (8192.0f / (float)ART_BEND_RANGE);
    int v = (int)(x + (x < 0.0f ? -0.5f : 0.5f));
    if (p->bend) {
        p->bend(ctx, (uint8_t)(ART_CH0 + q), semis);
        return;
    }
    v = v < 0 ? 0 : v > 16383 ? 16383 : v;
    emit(ctx, (uint8_t)(0xE0u | (ART_CH0 + q)), (uint8_t)(v & 0x7F), (uint8_t)(v >> 7));
}
static int held_over(const art_player *p, unsigned q, const int8_t *np, unsigned tied)
{
    return p->on[q] != ARR_REST && (tied >> q & 1u) && p->on[q] == np[q];
}
/* the chord line note i is heard against, read from the last (the parts held over: where they sound) */
static void tune_read(art_player *p, unsigned i)
{
    const art_take *a = p->a;
    const int8_t *np = a->pitch[p->ver][i];
    unsigned q, tied = a->tied[p->ver][i], f = a->chord[p->ver][i];
    int_prev pv;
    if (f >= a->nframes)
        f = a->nframes - 1u;
    if (p->rd_ok && f == p->rd_frame)
        return;
    if (p->rd_ok) {
        int_prev_of(&pv, &p->rd);
        for (q = 0; q < a->section->n; q++)
            if (held_over(p, q, np, tied)) {
                unsigned pc = (unsigned)p->on[q] % 12u;
                pv.off[pc] = p->cents[q], pv.mask |= (uint16_t)(1u << pc), pv.held |= (uint16_t)(1u << pc);
            }
    }
    int_read(a->frame[f].chord.root, a->frame[f].chord.mask, p->rd_ok ? &pv : 0, p->tune, &p->rd);
    p->rd_ok = 1, p->rd_frame = (uint8_t)f;
}

static void strike(art_player *p, unsigned i, art_emit_fn emit, void *ctx)
{
    const art_take *a = p->a;
    const int8_t *np = a->pitch[p->ver][i];
    unsigned q, tied = a->tied[p->ver][i];
    int tuned = p->tune && a->nframes;
    if (tuned)
        tune_read(p, i);
    for (q = 0; q < a->section->n; q++) {
        uint8_t ch = (uint8_t)(ART_CH0 + q);
        if (held_over(p, q, np, tied))
            continue;                    /* held over, not struck again */
        if (p->on[q] != ARR_REST)
            emit(ctx, (uint8_t)(0x80u | ch), (uint8_t)p->on[q], 0);
        p->on[q] = np[q];
        if (np[q] != ARR_REST) {
            if (tuned) {                 /* its pitch in the chord's series, before it sounds */
                p->cents[q] = int_offset(&p->rd, (unsigned)np[q] % 12u, p->tune);
                part_bend(p, q, emit, ctx);
            }
            emit(ctx, (uint8_t)(0x90u | ch), (uint8_t)np[q], p->vel);
        }
    }
}

void art_play_end(art_player *p, art_emit_fn emit, void *ctx)
{
    unsigned q;
    for (q = 0; q < ARR_MAX_PARTS; q++)
        if (p->on[q] != ARR_REST) {
            emit(ctx, (uint8_t)(0x80u | (ART_CH0 + q)), (uint8_t)p->on[q], 0);
            p->on[q] = ARR_REST;
        }
    p->cur = -1;
}

void art_play_version(art_player *p, unsigned ver, art_emit_fn emit, void *ctx)
{
    ver = ver < p->a->nver ? ver : 0u;
    if (ver == p->ver)
        return;
    p->ver = (uint8_t)ver;
    if (p->cur >= 0)
        strike(p, (unsigned)p->cur, emit, ctx);
}

void art_play(art_player *p, uint8_t st, uint8_t d1, uint8_t d2, art_emit_fn emit, void *ctx)
{
    const art_take *a = p->a;
    unsigned kind = st & 0xF0u, ch = st & 15u, q, n = a->section ? a->section->n : 0u, li = 0;
    d1 &= 0x7Fu, d2 &= 0x7Fu;
    if (kind == 0x90u && d2) {
        unsigned k = p->k < 0xFFFFu ? p->k++ : p->k, cls = k < a->nons ? a->on_cls[k] : ART_PASS;
        if (cls == ART_PASS || !n) {
            p->passing = 1;
            p->passed[ch][d1 >> 3] |= (uint8_t)(1u << (d1 & 7u));
            emit(ctx, st, d1, d2);
        } else if (cls != ART_UNDER && cls - 1u < a->nline) {
            p->cur = (int16_t)(cls - 1u), p->cur_ch = (uint8_t)ch, p->cur_pitch = d1, p->line_ch = (uint8_t)ch;
            p->vel = d2;
            strike(p, cls - 1u, emit, ctx);
        }
        return;
    }
    if (kind == 0x80u || kind == 0x90u) {
        if (p->passed[ch][d1 >> 3] >> (d1 & 7u) & 1u) {
            p->passed[ch][d1 >> 3] &= (uint8_t)~(1u << (d1 & 7u));
            emit(ctx, st, d1, d2);
        } else if (p->cur >= 0 && ch == p->cur_ch && d1 == p->cur_pitch)
            art_play_end(p, emit, ctx);
        return;
    }
    if (kind == 0xC0u || p->passing) {
        emit(ctx, st, d1, d2);           /* a change of sound; past the arrangement, everything as it was */
        return;
    }
    if (ch != p->line_ch) {
        if (!ch && ART_CH0)              /* (channel 1 is no part's) */
            emit(ctx, st, d1, d2);
        return;
    }
    for (q = 0; q < n; q++)
        if (a->section->part[q].lead)
            li = q;
    if (kind == 0xE0u && p->tune && a->nframes) {   /* tuned: the line's bend (in the synths' range on its channel)
                                                   * on top of the lead's offset */
        p->line_bend = ((float)(d2 << 7 | d1) - 8192.0f) * (1.0f / 8192.0f) * (float)(ch ? ART_BEND_RANGE : ART_BEND_MASTER);
        if (p->on[li] != ARR_REST)
            part_bend(p, li, emit, ctx);
    } else if (kind == 0xE0u)            /* the line's bend: the lead's */
        emit(ctx, (uint8_t)(0xE0u | (ART_CH0 + li)), d1, d2);
    else if ((kind == 0xB0u && d1 < 120u) || kind == 0xD0u)
        for (q = 0; q < n; q++)
            emit(ctx, (uint8_t)(kind | (ART_CH0 + q)), d1, d2);
    else if (kind == 0xA0u && d1 == p->cur_pitch && p->cur >= 0)   /* the line note's own pressure: each part's note */
        for (q = 0; q < n; q++)
            if (p->on[q] != ARR_REST)
                emit(ctx, (uint8_t)(0xA0u | (ART_CH0 + q)), (uint8_t)p->on[q], d2);
}

/* ------------------------------------------------------------- save --- */
static void words_q(void *ctx, uint8_t st, uint8_t d1, uint8_t d2)
{
    art_words *w = (art_words *)ctx;
    if (w->nq < sizeof w->q / sizeof w->q[0])
        w->q[w->nq++] = (uint32_t)st << 16 | (uint32_t)d1 << 8 | d2;
}

void art_words_start(art_words *w, const art_take *a, unsigned ver, const rec_take *take)
{
    mvane_zero(w, sizeof *w);
    art_play_start(&w->p, a, ver);
    w->take = take;
}

unsigned art_words_next(art_words *w, uint32_t *out, unsigned max)
{
    unsigned n = 0, qi = 0;
    for (;;) {
        while (qi < w->nq) {
            while (w->pend >= 255u) {    /* time words first, as rec_put writes them */
                uint32_t g = w->pend > 0xFFFFFFu ? 0xFFFFFFu : w->pend;
                if (n + 2u > max)
                    goto full;
                out[n++] = (g >> 16) << 24 | (g & 0xFFFFu);
                w->pend -= g;
            }
            if (n + 1u > max)
                goto full;
            out[n++] = w->pend << 24 | w->q[qi++];
            w->pend = 0;
        }
        w->nq = 0, qi = 0;
        if (w->i >= w->take->count) {
            if (w->ended)
                return n;
            w->ended = 1;
            art_play_end(&w->p, words_q, w);
            continue;
        }
        {
            uint32_t x = rec_word(w->take, w->i++), st = AT_ST(x);
            w->pend += st == REC_TIME ? AT_GAP(x) : AT_DT(x);
            if (st != REC_TIME)
                art_play(&w->p, (uint8_t)st, (uint8_t)AT_D1(x), (uint8_t)AT_D2(x), words_q, w);
        }
    }
full:                                    /* the rest of the queue waits for the next call */
    {
        unsigned j;
        for (j = 0; qi + j < w->nq; j++)
            w->q[j] = w->q[qi + j];
        w->nq = (uint8_t)j;
    }
    return n;
}
