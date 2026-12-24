/* SPDX-License-Identifier: GPL-3.0-only */
/* Adaptive intonation by chord context (intone.h): the suite's readChord and offsetInContext, in the same order of search,
 * so that ties fall the same way */
#include "intone.h"
#include "port.h"

/* the odd harmonics 1, 3, .. 63: cents above the fundamental (octave-reduced), and log2 */
#define INT_NH 32u
static const float INT_H_CENTS[INT_NH] = {
    0.000000f, 701.955001f, 386.313714f, 968.825906f, 203.910002f, 551.317942f, 840.527662f, 1088.268715f,
    104.955410f, 297.513016f, 470.780907f, 628.274347f, 772.627428f, 905.865003f, 1029.577194f, 1145.035572f,
    53.272943f, 155.139620f, 251.344039f, 342.482663f, 429.062406f, 511.517706f, 590.223716f, 665.506622f,
    737.651813f, 806.910410f, 873.504545f, 937.631656f, 999.468017f, 1059.171659f, 1116.884805f, 1172.735908f};
static const float INT_H_LOG2[INT_NH] = {
    0.0000000f, 1.5849625f, 2.3219281f, 2.8073549f, 3.1699250f, 3.4594316f, 3.7004397f, 3.9068906f,
    4.0874628f, 4.2479275f, 4.3923174f, 4.5235620f, 4.6438562f, 4.7548875f, 4.8579810f, 4.9541963f,
    5.0443941f, 5.1292830f, 5.2094534f, 5.2854022f, 5.3575520f, 5.4262648f, 5.4918531f, 5.5545889f,
    5.6147098f, 5.6724253f, 5.7279205f, 5.7813597f, 5.8328900f, 5.8826430f, 5.9307373f, 5.9772799f};

#define INT_MAXC 4u                      /* candidates an interval may have (the defaults: at most 3, the minor seventh's) */
#define INT_TRI(i) ((i) * ((i) + 1u) / 2u)
#define INT_EPS 1e-4f                    /* a reading replaces the best only when better by more (the suite: 1e-9, in
                                          * doubles; single precision needs room) */

static unsigned int_m12(int x) { return (unsigned)(((x % 12) + 12) % 12); }
static float int_fabs(float x) { return x < 0.0f ? -x : x; }

float int_harmonic_cents(unsigned h) { return h & 1u && h < 64u ? INT_H_CENTS[h >> 1] : 0.0f; }
static float int_hdev(unsigned h)           /* cents away from the equal-tempered interval it stands for */
{
    float c = INT_H_CENTS[h >> 1];
    int near = (int)(c / 100.0f + 0.5f);
    return c - 100.0f * (float)near;
}
static unsigned int_hint(unsigned h) { return int_m12((int)(INT_H_CENTS[h >> 1] / 100.0f + 0.5f)); }

static unsigned int_gcd(unsigned a, unsigned b)
{
    while (b) {
        unsigned t = a % b;
        a = b, b = t;
    }
    return a;
}
float int_pair(unsigned a, unsigned b)
{
    unsigned g = int_gcd(a, b);
    return INT_H_LOG2[(a / g) >> 1] + INT_H_LOG2[(b / g) >> 1];
}

void int_default_options(int_options *o)
{
    o->seventh = INT_SEV_ALL, o->max_dev = 35.0f, o->common_w = 0.2f, o->held_w = 2.0f;
}

/* the harmonics standing for an interval, simplest first; how many */
static unsigned int_cands(unsigned interval, float max_dev, uint8_t out[INT_MAXC])
{
    unsigned h, n = 0;
    for (h = 1; h < 64u && n < INT_MAXC; h += 2u)
        if (int_hint(h) == interval && int_fabs(int_hdev(h)) <= max_dev)
            out[n++] = (uint8_t)h;
    return n;
}

void int_prev_of(int_prev *p, const int_reading *r)
{
    unsigned i;
    for (i = 0; i < 12u; i++)
        p->off[i] = r->off[i];
    p->mask = r->mask, p->held = 0, p->root = r->root;
}

/* the search's state: the chord's pitch classes and their candidates over one fundamental, the best so far */
typedef struct {
    const int_prev *prev;
    const int_options *o;
    int_reading *r;
    uint8_t set[12], cand[12][INT_MAXC], nc[12], hs[12];
    float cdev[12][INT_MAXC], dev[12];   /* each candidate's deviation; the choice's */
    uint8_t cix[12][INT_MAXC], ix[12];   /* each candidate's place in pair[]; the choice's */
    unsigned nh;
    float pair[INT_NH * (INT_NH + 1u) / 2u];   /* rule 1's measure between the harmonics in play (a look-up, not a gcd
                                          * a node), a triangle: i with j <= i at INT_TRI(i) + j (2 KB, not 4) */
    unsigned n, iroot, i7, f;
    float best;
    int have;
} int_search;

static void int_try_levels(int_search *s, float cx, float simple)   /* rule 3: each level worth trying, for one choice */
{
    const int_prev *prev = s->prev;
    float levels[13];
    unsigned i, j, nl = 0;
    if (!prev)
        levels[nl++] = -s->dev[s->iroot];
    else {
        levels[nl++] = (prev->mask >> prev->root & 1u ? prev->off[prev->root] : 0.0f) - s->dev[s->iroot];
        for (i = 0; i < s->n; i++)
            if (prev->mask >> s->set[i] & 1u)
                levels[nl++] = prev->off[s->set[i]] - s->dev[i];
    }
    for (j = 0; j < nl; j++) {
        float moved = 0.0f, cost;
        if (prev)
            for (i = 0; i < s->n; i++)
                if (prev->mask >> s->set[i] & 1u) {
                    float w = prev->held >> s->set[i] & 1u ? s->o->held_w : s->o->common_w;
                    moved += w * int_fabs(levels[j] + s->dev[i] - prev->off[s->set[i]]);
                    if (s->have && cx + moved + simple >= s->best - INT_EPS)
                        break;           /* (no better: the rest only adds) */
                }
        cost = cx + moved + simple;
        if (s->have && cost >= s->best - INT_EPS)
            continue;
        s->have = 1, s->best = cost;
        s->r->fund = (uint8_t)s->f, s->r->level = levels[j], s->r->complexity = cx;
        for (i = 0; i < 12u; i++)
            s->r->h[i] = 0, s->r->off[i] = 0.0f;
        for (i = 0; i < s->n; i++)
            s->r->h[s->set[i]] = s->hs[i], s->r->off[s->set[i]] = levels[j] + s->dev[i];
    }
}

/* every choice of one candidate per pitch class, the first slowest (the suite's order), depth first: rule 1's sum and
 * the simplicity grow as it goes, and every term of the cost is at least 0, so a branch already no better than the best
 * is left (exactly: what it leaves could not replace the best) */
static void int_choose(int_search *s, unsigned d, float cx, float simple)
{
    unsigned k, i;
    if (s->have && cx + simple * 1e-3f >= s->best - INT_EPS)
        return;
    if (d == s->n) {
        if (s->i7 < 12u && s->hs[s->i7] != 7u * s->hs[s->iroot])   /* rule 2 */
            return;
        int_try_levels(s, cx, simple * 1e-3f);
        return;
    }
    for (k = 0; k < s->nc[d]; k++) {
        float add = 0.0f;
        unsigned c = s->cix[d][k];
        const float *row = s->pair + INT_TRI(c);
        s->hs[d] = s->cand[d][k], s->dev[d] = s->cdev[d][k], s->ix[d] = (uint8_t)c;
        for (i = 0; i < d; i++)          /* (the same sum, in the same order, as the square table's) */
            add += s->ix[i] <= c ? row[s->ix[i]] : s->pair[INT_TRI((unsigned)s->ix[i]) + c];
        int_choose(s, d + 1u, cx + add, simple + INT_H_LOG2[s->hs[d] >> 1]);
    }
}

void int_read(unsigned root, uint16_t pcs, const int_prev *prev, const int_options *o, int_reading *r)
{
    static int_search s;                 /* (2.5 KB with its table: off the stack) */
    uint8_t byint[12][INT_MAXC], nby[12], hix[INT_NH], hl[INT_NH];
    unsigned i, n = 0, f;
    uint16_t mask;
    root = int_m12((int)root);
    mask = (uint16_t)((pcs & 0xFFFu) | 1u << root | (prev ? prev->held & 0xFFFu : 0u));
    s.prev = prev, s.o = o, s.r = r, s.have = 0, s.best = 0.0f, s.iroot = 0, s.i7 = 12u;
    for (i = 0; i < 12u; i++) {          /* the set, rising (the suite sorts it) */
        if (mask >> i & 1u) {
            if (i == root)
                s.iroot = n;
            if (i == int_m12((int)root + 10))
                s.i7 = n;
            s.set[n++] = (uint8_t)i;
        }
        nby[i] = (uint8_t)int_cands(i, o->max_dev, byint[i]);
    }
    s.n = n, s.nh = 0;
    for (i = 0; i < INT_NH; i++)
        hix[i] = 0xFFu;
    for (i = 0; i < 12u; i++) {          /* the harmonics in play, and their pairs */
        unsigned k;
        for (k = 0; k < nby[i]; k++)
            if (hix[byint[i][k] >> 1] == 0xFFu)
                hix[byint[i][k] >> 1] = (uint8_t)s.nh, hl[s.nh++] = byint[i][k];
    }
    for (i = 0; i < s.nh; i++) {
        unsigned j;
        for (j = 0; j <= i; j++)
            s.pair[INT_TRI(i) + j] = int_pair(hl[i], hl[j]);
    }
    {                                    /* rule 2: which chords it binds */
        int maj = mask >> int_m12((int)root + 4) & 1u, min = mask >> int_m12((int)root + 3) & 1u;
        unsigned bound = o->seventh == INT_SEV_ALL ? (unsigned)(maj || min)
                       : o->seventh == INT_SEV_DOMINANT ? (unsigned)maj : 0u;
        if (!bound)
            s.i7 = 12u;
    }
    mvane_zero(r, sizeof *r);
    r->root = (uint8_t)root, r->mask = mask;
    for (f = 0; f < 12u; f++) {
        int empty = 0;
        for (i = 0; i < n; i++) {
            unsigned iv = int_m12((int)s.set[i] - (int)f), k;
            s.nc[i] = nby[iv];
            for (k = 0; k < nby[iv]; k++)
                s.cand[i][k] = byint[iv][k], s.cdev[i][k] = int_hdev(byint[iv][k]), s.cix[i][k] = hix[byint[iv][k] >> 1];
            empty |= !nby[iv];
        }
        if (!empty) {
            s.f = f;
            int_choose(&s, 0, 0.0f, 0.0f);
        }
    }
}

float int_offset(const int_reading *r, unsigned pc, const int_options *o)
{
    uint8_t c[INT_MAXC];
    unsigned n, k, q, best = 0;
    float bc = 0.0f;
    pc = int_m12((int)pc);
    if (r->mask >> pc & 1u)
        return r->off[pc];
    n = int_cands(int_m12((int)pc - (int)r->fund), o->max_dev, c);
    if (!n)
        return r->level;
    for (k = 0; k < n; k++) {
        float cost = 0.0f;
        for (q = 0; q < 12u; q++)
            if (r->h[q])
                cost += int_pair(c[k], r->h[q]);
        if (!k || cost < bc - INT_EPS)
            bc = cost, best = k;
    }
    return r->level + int_hdev(c[best]);
}
