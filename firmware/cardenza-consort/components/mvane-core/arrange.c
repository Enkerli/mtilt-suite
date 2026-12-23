/* SPDX-License-Identifier: GPL-3.0-only */
/* The arranger (arrange.h). A port of music-suite's @enkerli/arrange and the parts of @enkerli/theory it uses
 * (voicing.ts, chordScale.ts): each function below names the one it ports, and follows it step for step, in the
 * same order, so the two read side by side. Pitch classes are 12-bit masks here (bit k = pitch class k); the suite's
 * arrays of pitch classes keep an order where it matters (a chord's members: root, third, fifth, seventh). */
#include "arrange.h"
#include "port.h"

/* ───────────────────────── small helpers ───────────────────────── */

static int m12(int x)
{
    x %= 12;
    return x < 0 ? x + 12 : x;
}
static int has_pc(uint16_t mask, int pc) { return (mask >> m12(pc)) & 1u; }
static uint16_t rotl12(uint16_t m, int k)          /* every pitch class up by k */
{
    k = m12(k);
    return (uint16_t)(((m << k) | (m >> (12 - k))) & 0xFFFu);
}
static uint16_t intervals_above(int root, uint16_t mask) { return rotl12(mask, -root); }
static int imin(int a, int b) { return a < b ? a : b; }
static int imax(int a, int b) { return a > b ? a : b; }
static int isign(int x) { return (x > 0) - (x < 0); }
static float fmin_(float a, float b) { return a < b ? a : b; }
static float fabs_(float a) { return a < 0.0f ? -a : a; }
static int floordiv(int a, int b) { int q = a / b; return (a % b != 0 && ((a < 0) != (b < 0))) ? q - 1 : q; }

/* Float stand-ins for exp, log, sqrt and cos (core/ calls no library; the FM-1's FPU is single precision). Only
 * learning (exp) and versions (all four, for a normal deviate) use them: neither needs more than a few digits. */
typedef union { float f; uint32_t u; } fbits;
static float a_exp(float x)
{
    fbits b;
    float k, r, p;
    int n;
    if (x > 88.0f)
        x = 88.0f;
    if (x < -87.0f)
        return 0.0f;
    k = x * 1.44269504f;
    n = (int)(k + (k >= 0.0f ? 0.5f : -0.5f));
    r = x - (float)n * 0.693145752f - (float)n * 1.42860677e-06f;     /* ln 2 in two parts */
    p = 1.0f + r * (1.0f + r * (0.5f + r * (1.0f / 6.0f + r * (1.0f / 24.0f + r * (1.0f / 120.0f + r * (1.0f / 720.0f))))));
    b.u = (uint32_t)(n + 127) << 23;
    return p * b.f;
}
static float a_log(float x)                       /* x > 0 */
{
    fbits b;
    int e;
    float m, s, s2;
    b.f = x;
    e = (int)((b.u >> 23) & 255u) - 127;
    b.u = (b.u & 0x7FFFFFu) | 0x3F800000u;
    m = b.f;
    if (m > 1.41421356f) {
        m *= 0.5f;
        e++;
    }
    s = (m - 1.0f) / (m + 1.0f);
    s2 = s * s;
    return 2.0f * s * (1.0f + s2 * (1.0f / 3.0f + s2 * (1.0f / 5.0f + s2 * (1.0f / 7.0f + s2 * (1.0f / 9.0f)))))
           + (float)e * 0.693147181f;
}
static float a_sqrt(float x)
{
    fbits b;
    float y;
    int i;
    if (x <= 0.0f)
        return 0.0f;
    b.f = x;
    b.u = (b.u >> 1) + 0x1FBD1DF5u;
    y = b.f;
    for (i = 0; i < 4; i++)
        y = 0.5f * (y + x / y);
    return y;
}
static float a_cos(float x)                       /* x in [0, 2 pi) */
{
    const float PI = 3.14159265f;
    float t = x - PI, sgn = -1.0f, t2;            /* cos x = -cos(x - pi) */
    if (t < 0.0f)
        t = -t;
    if (t > PI / 2.0f) {                          /* cos t = -cos(pi - t) */
        t = PI - t;
        sgn = -sgn;
    }
    t2 = t * t;
    return sgn * (1.0f - t2 / 2.0f * (1.0f - t2 / 12.0f * (1.0f - t2 / 30.0f * (1.0f - t2 / 56.0f *
                 (1.0f - t2 / 90.0f * (1.0f - t2 / 132.0f))))));
}

/* ───────────────────────── names ───────────────────────── */

const char *const ARR_TECH_NAMES[ARR_NTECH] = {
    "close", "drop2", "drop3", "drop24", "five", "spread", "quartal", "four", "trio", "unison",
    "approach-chromatic", "approach-diatonic", "approach-dominant", "approach-diminished",
    "bb-root", "bb-fifth", "bb-passing", "bb-dominant",
    "satb-root", "satb-inv1", "satb-inv2", "satb-inv3", "satb-passing",
};
static const char *const FEATURE_NAMES[ARR_F_TECH] = {
    "range", "crowd", "rests", "flat9", "motion", "leap", "switch", "divisi", "parallel", "ring", "double5",
    "bariAbove", "gap", "clash", "omit5", "double3", "topSecond", "par58", "hidden58", "overlap", "leadingTone",
    "seventhRes", "innerLeap", "awkward", "bassMotion", "outerSimilar", "moveOnPassing",
};
static const char *const BUCKETS[3] = { "short", "mid", "long" };

static unsigned put(char *out, unsigned at, unsigned cap, const char *s)
{
    while (*s && at + 1 < cap)
        out[at++] = *s++;
    out[at] = 0;
    return at;
}
void arr_feature_name(unsigned f, char out[32])
{
    unsigned at = 0;
    out[0] = 0;
    if (f < ARR_F_TECH) {
        put(out, 0, 32, FEATURE_NAMES[f]);
        return;
    }
    if (f >= ARR_NFEAT)
        return;
    at = put(out, at, 32, "tech:");
    at = put(out, at, 32, ARR_TECH_NAMES[(f - ARR_F_TECH) / 3]);
    at = put(out, at, 32, "@");
    put(out, at, 32, BUCKETS[(f - ARR_F_TECH) % 3]);
}
int arr_feature_index(const char *name)
{
    char buf[32];
    unsigned f, k;
    for (f = 0; f < ARR_NFEAT; f++) {
        arr_feature_name(f, buf);
        for (k = 0; buf[k] && buf[k] == name[k]; k++)
            ;
        if (buf[k] == 0 && name[k] == 0)
            return (int)f;
    }
    return -1;
}

/* search.ts: TECH_COST and defaultWeights() */
static const float TECH_COST[ARR_NTECH][3] = {
    { 0.3f, 0.6f, 1.2f }, { 0.2f, 0.0f, 0.4f }, { 0.6f, 0.4f, 0.6f }, { 1.0f, 0.5f, 0.3f }, { 1.0f, 0.6f, 0.1f },
    { 2.0f, 1.0f, 0.0f }, { 1.0f, 0.8f, 0.6f }, { 0.9f, 1.0f, 1.5f }, { 0.8f, 1.0f, 1.4f }, { 1.2f, 2.0f, 3.0f },
    { 0.2f, 0.4f, 1.0f }, { 0.3f, 0.4f, 1.0f }, { 0.5f, 0.4f, 0.6f }, { 0.4f, 0.5f, 0.8f },
    { 0.0f, 0.0f, 0.0f }, { 0.3f, 0.3f, 0.4f }, { 0.1f, 0.5f, 1.5f }, { 0.4f, 0.4f, 0.5f },
    { 0.0f, 0.0f, 0.0f }, { 0.3f, 0.3f, 0.3f }, { 1.2f, 1.5f, 1.8f }, { 0.6f, 0.6f, 0.6f }, { 0.1f, 0.5f, 1.5f },
};
static const float NAMED_WEIGHTS[ARR_F_TECH] = {
    0.5f, 3.0f, 0.6f, 0.3f, 0.08f, 0.5f, 0.6f, 0.4f, 0.5f, 1.2f, 0.4f, 0.1f, 0.3f, 1.0f, 0.5f, 0.6f, 1.0f,
    5.0f, 1.0f, 1.5f, 2.0f, 2.0f, 0.5f, 1.0f, 0.03f, 0.2f, 0.4f,
};
void arr_default_weights(float w[ARR_NFEAT])
{
    unsigned i, t, b;
    for (i = 0; i < ARR_F_TECH; i++)
        w[i] = NAMED_WEIGHTS[i];
    for (t = 0; t < ARR_NTECH; t++)
        for (b = 0; b < 3; b++)
            w[ARR_F_TECH + 3 * t + b] = TECH_COST[t][b];
}
float arr_cost(const float w[ARR_NFEAT], const float f[ARR_NFEAT])
{
    float s = 0.0f;
    unsigned i;
    for (i = 0; i < ARR_NFEAT; i++)
        s += w[i] * f[i];
    return s;
}

/* ───────────────────────── sections (section.ts) ───────────────────────── */

/* Every saxophone fingers the same, so one written range serves them all (written low C to the C two octaves
 * above, C4-C6), moved by the transposition. */
#define SAX(tr, wlo, whi, ch, ld) { (uint8_t)((wlo) - (tr)), (uint8_t)((whi) - (tr)), (uint8_t)(60 - (tr)), \
                                    (uint8_t)(84 - (tr)), ch, ld, 0 }
const arr_section ARR_SAX_SOLI = { "sax-soli", ARR_SOLI, 5, {
    SAX(9, 58, 89, 0, 1), SAX(9, 58, 89, 1, 0), SAX(14, 58, 89, 2, 0), SAX(14, 58, 89, 3, 0), SAX(21, 57, 89, 4, 0) } };
const arr_section ARR_QUARTET = { "barbershop", ARR_BARBERSHOP, 4, {
    { 53, 77, 57, 72, 0, 0, 0 }, { 48, 69, 48, 62, 1, 1, 0 }, { 45, 65, 48, 62, 2, 0, 1 }, { 36, 57, 40, 55, 3, 0, 0 } } };
const arr_section ARR_CHOIR = { "satb", ARR_SATB, 4, {
    { 60, 81, 62, 77, 0, 1, 0 }, { 53, 74, 55, 72, 1, 0, 0 }, { 47, 69, 48, 65, 2, 0, 0 }, { 38, 62, 40, 60, 3, 0, 0 } } };

static int lead_index(const arr_section *s)
{
    unsigned i;
    for (i = 0; i < s->n; i++)
        if (s->part[i].lead)
            return (int)i;
    return 0;
}

/* ───────────────────────── theory: chordScale.ts ───────────────────────── */

enum { SC_IONIAN, SC_DORIAN, SC_PHRYGIAN, SC_LYDIAN, SC_MIXOLYDIAN, SC_AEOLIAN, SC_LOCRIAN, SC_MELODIC_MINOR,
       SC_LYDIAN_DOM, SC_MIXO_B13, SC_ALTERED, SC_WHOLE_TONE, SC_LYDIAN_AUG, SC_DIM_WH, SC_DIM_HW };
#define BIT(i) (1u << (i))
static const uint16_t SCALE_MASKS[] = {
    BIT(0) | BIT(2) | BIT(4) | BIT(5) | BIT(7) | BIT(9) | BIT(11), BIT(0) | BIT(2) | BIT(3) | BIT(5) | BIT(7) | BIT(9) | BIT(10),
    BIT(0) | BIT(1) | BIT(3) | BIT(5) | BIT(7) | BIT(8) | BIT(10), BIT(0) | BIT(2) | BIT(4) | BIT(6) | BIT(7) | BIT(9) | BIT(11),
    BIT(0) | BIT(2) | BIT(4) | BIT(5) | BIT(7) | BIT(9) | BIT(10), BIT(0) | BIT(2) | BIT(3) | BIT(5) | BIT(7) | BIT(8) | BIT(10),
    BIT(0) | BIT(1) | BIT(3) | BIT(5) | BIT(6) | BIT(8) | BIT(10), BIT(0) | BIT(2) | BIT(3) | BIT(5) | BIT(7) | BIT(9) | BIT(11),
    BIT(0) | BIT(2) | BIT(4) | BIT(6) | BIT(7) | BIT(9) | BIT(10), BIT(0) | BIT(2) | BIT(4) | BIT(5) | BIT(7) | BIT(8) | BIT(10),
    BIT(0) | BIT(1) | BIT(3) | BIT(4) | BIT(6) | BIT(8) | BIT(10), BIT(0) | BIT(2) | BIT(4) | BIT(6) | BIT(8) | BIT(10),
    BIT(0) | BIT(2) | BIT(4) | BIT(6) | BIT(8) | BIT(9) | BIT(11), BIT(0) | BIT(2) | BIT(3) | BIT(5) | BIT(6) | BIT(8) | BIT(9) | BIT(11),
    BIT(0) | BIT(1) | BIT(3) | BIT(4) | BIT(6) | BIT(7) | BIT(9) | BIT(10),
};

typedef struct { uint16_t scale, tensions; } arr_cscale;   /* absolute pitch classes */

/* pickScale: the chord-scale and its alternates for intervals above the root; returns how many (the first is it) */
static unsigned pick_scale(uint16_t iv, int out[3])
{
#define H(i) ((iv >> (i)) & 1u)
    enum { MAJ, MIN, SUS, NONE } third = H(4) ? MAJ : H(3) ? MIN : (H(2) || H(5)) ? SUS : NONE;
    int perfect5 = (int)H(7), aug5 = H(8) && !H(7), dim5 = H(6) && !H(7), maj7 = (int)H(11), flat7 = (int)H(10);
    int dim7 = H(9) && !H(10) && !H(11), flat9 = (int)H(1), sharp9 = H(3) && third == MAJ;
    int sharp11 = H(6) && perfect5, flat13 = H(8) && perfect5;
#undef H
#define R1(a) do { out[0] = a; return 1; } while (0)
#define R2(a, b) do { out[0] = a; out[1] = b; return 2; } while (0)
#define R3(a, b, c) do { out[0] = a; out[1] = b; out[2] = c; return 3; } while (0)
    if (third == MIN && dim5 && dim7) R1(SC_DIM_WH);
    if (third == MIN && dim5 && flat7) R2(SC_LOCRIAN, SC_DORIAN);
    if (third == MIN && maj7) R1(SC_MELODIC_MINOR);
    if (third == MIN) {
        if ((iv >> 8 & 1u) && !(iv >> 9 & 1u)) R3(SC_AEOLIAN, SC_PHRYGIAN, SC_DORIAN);
        R2(SC_DORIAN, SC_AEOLIAN);
    }
    if ((third == MAJ || third == SUS) && flat7) {
        if ((flat9 || sharp9) && (aug5 || dim5 || flat13)) R2(SC_ALTERED, SC_DIM_HW);
        if (flat9 || sharp9) R2(SC_DIM_HW, SC_ALTERED);
        if (sharp11) R2(SC_LYDIAN_DOM, SC_MIXOLYDIAN);
        if (aug5) R2(SC_WHOLE_TONE, SC_ALTERED);
        if (flat13) R2(SC_MIXO_B13, SC_MIXOLYDIAN);
        R1(SC_MIXOLYDIAN);
    }
    if (third == MAJ) {
        if (aug5 && maj7) R2(SC_LYDIAN_AUG, SC_LYDIAN);
        if (aug5) R1(SC_WHOLE_TONE);
        if (sharp11) R2(SC_LYDIAN, SC_IONIAN);
        R2(SC_IONIAN, SC_LYDIAN);
    }
    R2(SC_IONIAN, SC_MIXOLYDIAN);
#undef R1
#undef R2
#undef R3
}

static unsigned popcount12(uint16_t m)
{
    unsigned n = 0;
    for (; m; m &= (uint16_t)(m - 1))
        n++;
    return n;
}

/* chordScaleFor: the scale with the fewest avoid notes (a scale tone a half step over a chord tone) among those that
 * hold every chord tone; its tensions are its tones that are neither chord tones nor avoid notes. */
static arr_cscale chord_scale_for(int root, uint16_t chord)
{
    arr_cscale cs = { 0, 0 };
    int ids[3], r = m12(root);
    unsigned n, i, best = 0, any_eligible = 0;
    uint16_t sc[3], avoid[3];
    int eligible[3];
    if (!chord)
        return cs;
    n = pick_scale(intervals_above(r, chord), ids);
    for (i = 0; i < n; i++) {
        sc[i] = rotl12(SCALE_MASKS[ids[i]], r);
        avoid[i] = (uint16_t)(sc[i] & ~chord & rotl12(chord, 1));
        eligible[i] = (chord & ~sc[i]) == 0;
        any_eligible |= (unsigned)eligible[i];
    }
    for (i = 0; i < n; i++)
        if (!any_eligible || eligible[i]) {
            best = i;
            break;
        }
    for (i = 0; i < n; i++)
        if ((!any_eligible || eligible[i]) && popcount12(avoid[i]) < popcount12(avoid[best]))
            best = i;
    cs.scale = sc[best];
    cs.tensions = (uint16_t)(sc[best] & ~chord & ~avoid[best]);
    return cs;
}

/* ───────────────────────── theory: voicing.ts ───────────────────────── */

typedef struct { int n; int v[8]; } vce;     /* a voicing, highest first */

/* fourPartMembers: root, third, fifth, seventh (or sixth) as intervals */
static void four_part_members(uint16_t iv, int m[4])
{
#define H(i) ((iv >> (i)) & 1u)
    int third = H(4) ? 4 : H(3) ? 3 : H(5) ? 5 : H(2) ? 2 : 4;
    int fifth = H(7) ? 7 : H(6) ? 6 : H(8) ? 8 : 7;
    int seventh = H(10) ? 10 : H(11) ? 11 : H(9) ? 9 : (fifth == 8 ? 10 : 9);
#undef H
    m[0] = 0;
    m[1] = third;
    m[2] = fifth;
    m[3] = seventh;
}

/* blockMembers: the four pitch classes for a block voicing under a lead (members in order), or 0 */
static int block_members(int root, uint16_t chord, int lead_pc, int pcs[4])
{
    int r = m12(root), mem[4], lead = m12(lead_pc - r), replaces, i;
    uint16_t iv = intervals_above(r, chord);
    four_part_members(iv, mem);
    for (i = 0; i < 4; i++)
        if (mem[i] == lead) {
            if (lead == 0 && mem[3] == 11)
                mem[3] = 9;                          /* root lead: the sixth replaces the major seventh */
            for (i = 0; i < 4; i++)
                pcs[i] = m12(mem[i] + r);
            return 1;
        }
    {
        arr_cscale cs = chord_scale_for(r, chord);
        int tension = (iv >> lead & 1u) || has_pc(cs.tensions, lead_pc);
        if (!tension)
            return 0;
    }
    if (lead == 1 || lead == 2 || (lead == 3 && mem[1] == 4))
        replaces = 0;
    else if (lead == 5)
        replaces = mem[1];
    else if ((lead == 6 || lead == 8 || lead == 9) && (mem[0] == 7 || mem[1] == 7 || mem[2] == 7 || mem[3] == 7))
        replaces = 7;
    else {                                           /* the nearest member, circularly; ties to the lower */
        int best = mem[0], bd = 99;
        for (i = 0; i < 4; i++) {
            int d = imin(m12(lead - mem[i]), m12(mem[i] - lead));
            if (d < bd || (d == bd && mem[i] < best)) {
                best = mem[i];
                bd = d;
            }
        }
        replaces = best;
    }
    for (i = 0; i < 4; i++)
        pcs[i] = m12((mem[i] == replaces ? lead : mem[i]) + r);
    return 1;
}

/* noteBelow: the highest note of a pitch class strictly below `below` */
static int note_below(int pc, int below) { return below - 1 - m12(below - 1 - pc); }

/* closeBelow: each next voice the highest note under the previous one of a pitch class still unused */
static int close_below(int lead, const int *pcs, int npcs, vce *out)
{
    int rest[12], nr = 0, i, j, li = -1, prev;
    for (i = 0; i < npcs; i++) {                     /* unique, in order */
        int pc = m12(pcs[i]), dup = 0;
        for (j = 0; j < nr; j++)
            dup |= rest[j] == pc;
        if (!dup)
            rest[nr++] = pc;
    }
    for (i = 0; i < nr; i++)
        if (rest[i] == m12(lead))
            li = i;
    if (li < 0)
        return 0;
    for (i = li; i < nr - 1; i++)
        rest[i] = rest[i + 1];
    nr--;
    out->n = 0;
    out->v[out->n++] = lead;
    prev = lead;
    while (nr) {
        int best = -1000, bi = -1;
        for (i = 0; i < nr; i++) {
            int n = note_below(rest[i], prev);
            if (n > best) {
                best = n;
                bi = i;
            }
        }
        out->v[out->n++] = best;
        for (i = bi; i < nr - 1; i++)
            rest[i] = rest[i + 1];
        nr--;
        prev = best;
    }
    return 1;
}

/* drop: lower the voices at the given positions from the top (1-based, a bit each) an octave, sort highest first */
static vce drop(vce v, unsigned positions)
{
    int i, j;
    for (i = 0; i < v.n; i++)
        if (positions >> (i + 1) & 1u)
            v.v[i] -= 12;
    for (i = 1; i < v.n; i++)
        for (j = i; j > 0 && v.v[j] > v.v[j - 1]; j--) {
            int t = v.v[j];
            v.v[j] = v.v[j - 1];
            v.v[j - 1] = t;
        }
    return v;
}
#define P2 (1u << 2)
#define P3 (1u << 3)
#define P4 (1u << 4)

static int vmin(const vce *v)
{
    int i, m = v->v[0];
    for (i = 1; i < v->n; i++)
        m = imin(m, v->v[i]);
    return m;
}
/* rootBass (candidates.ts): the root under the voicing's lowest note */
static vce root_bass(vce v, int root)
{
    v.v[v.n] = note_below(root, vmin(&v));
    v.n++;
    return v;
}

/* spread: the root in the bass, a guide tone a seventh or more above it, the rest close under the lead */
static int spread(int lead, int root, const int *pcs, int npcs, int guide_pc, vce *out)
{
    int bass = note_below(root, lead - 24 + 1), guide, upper[8], nu = 0, i;
    vce close;
    guide = bass + 7 + m12(guide_pc - (bass + 7));
    for (i = 0; i < npcs; i++) {
        int pc = m12(pcs[i]);
        if (pc != m12(guide_pc) || pc == m12(lead))
            upper[nu++] = pc;
    }
    if (!close_below(lead, upper, nu, &close) || vmin(&close) <= guide)
        return 0;
    *out = close;
    out->v[out->n++] = guide;
    out->v[out->n++] = bass;
    return 1;
}

/* quartal: fourths stacked down from the lead, every note in the scale (an augmented fourth where a perfect one
 * leaves it, unless perfect_only) */
static int quartal(int lead, uint16_t scale, int n, int perfect_only, vce *out)
{
    if (!has_pc(scale, lead))
        return 0;
    out->n = 0;
    out->v[out->n++] = lead;
    while (out->n < n) {
        int prev = out->v[out->n - 1];
        if (has_pc(scale, prev - 5))
            out->v[out->n++] = prev - 5;
        else if (!perfect_only && has_pc(scale, prev - 6))
            out->v[out->n++] = prev - 6;
        else
            return 0;
    }
    return 1;
}

/* midiToHz without pow: the semitone's ratio times a power of two */
static float hz(int note)
{
    static const float RATIO[12] = { 1.00000000f, 1.05946309f, 1.12246205f, 1.18920712f, 1.25992105f, 1.33483985f,
                                     1.41421356f, 1.49830708f, 1.58740105f, 1.68179283f, 1.78179744f, 1.88774863f };
    int d = note - 69, oct = floordiv(d, 12);
    float f = 440.0f * RATIO[d - 12 * oct];
    for (; oct > 0; oct--)
        f *= 2.0f;
    for (; oct < 0; oct++)
        f *= 0.5f;
    return f;
}

/* ───────────────────────── candidates.ts ───────────────────────── */

enum { CAT_CHORD_TONE, CAT_TENSION, CAT_APPROACH };

static uint8_t chord_has_seventh_flat9(int root, uint16_t chord)       /* isDominantFlat9's chord half */
{
    uint16_t iv = intervals_above(root, chord);
    return (iv >> 4 & 1u) && (iv >> 10 & 1u);
}

/* ringCost: how far the notes sit, by pitch class, from the odd harmonics (1-15) of the best common fundamental */
static float ring_cost(const int *notes, int n)
{
    static const float HARM[8] = { 0.0f, 701.955001f, 386.313714f, 968.825906f, 203.910002f, 551.317942f,
                                   840.527662f, 1088.26871f };
    int pcs[ARR_MAX_PARTS], np = 0, i, j, k;
    float best = 1e30f;
    if (n < 2)
        return 0.0f;
    for (i = 0; i < n; i++) {
        int pc = m12(notes[i]), dup = 0;
        for (j = 0; j < np; j++)
            dup |= pcs[j] == pc;
        if (!dup)
            pcs[np++] = pc;
    }
    for (i = 0; i < np; i++) {
        float c = 0.0f;
        for (j = 0; j < np; j++) {
            float cents = (float)m12(pcs[j] - pcs[i]) * 100.0f, d = 1e30f;
            for (k = 0; k < 8; k++) {
                float a = fabs_(cents - HARM[k]);
                d = fmin_(d, fmin_(a, 1200.0f - a));
            }
            c += fmin_(1.0f, d / 50.0f);
        }
        best = fmin_(best, c);
    }
    return best;
}

typedef struct {
    int lead, bucket, category, has_next, next_lead;
    arr_chord chord, next_chord;
} note_ctx;

typedef struct gen gen;
typedef void (*sink_fn)(gen *g, void *env, arr_cand *c);
struct gen {
    const arr_section *sec;
    int li, style;
    const arr_options *opt;
    const note_ctx *ctx;
    arr_cand *out;
    unsigned n, raw;
    uint8_t truncated;
};

/* the final list: what the suite's candidatesFor keeps (exclusions out, exact duplicates out, in order) */
static void push(gen *g, arr_cand *c)
{
    unsigned i, k;
    g->raw++;
    if (c->tech != ARR_T_UNISON && (g->opt->exclude >> c->tech & 1u))
        return;
    for (i = 0; i < g->n; i++) {
        for (k = 0; k < g->sec->n && g->out[i].notes[k] == c->notes[k]; k++)
            ;
        if (k == g->sec->n)
            return;
    }
    if (g->n >= ARR_MAX_CANDS) {
        g->truncated = 1;
        return;
    }
    g->out[g->n++] = *c;
}
static void sink_push(gen *g, void *env, arr_cand *c)
{
    (void)env;
    push(g, c);
}

/* finish: check the hard rules and score one assignment (notes per part, ARR_REST for a rest). soft: minor ninths
 * against a melody note that passes over the chord are a cost (clash), not a rejection. */
static int finish(gen *g, int tech, const int *notes, int chk_root, uint16_t chk_mask, int soft, arr_cand *c)
{
    const arr_section *s = g->sec;
    int sounding[ARR_MAX_PARTS], ns = 0, i, j, prev = ARR_REST, bottom, outside = 0, rests = 0, flat9 = 0,
        clash = 0;
    float crowd = 0.0f;
    for (i = 0; i < s->n; i++) {
        int n = notes[i];
        const arr_part *p = &s->part[i];
        if (n == ARR_REST)
            continue;
        if (i == g->li)
            continue;
        if (n < p->lo || n > p->hi)
            return 0;
        outside += n < p->comf_lo ? p->comf_lo - n : n > p->comf_hi ? n - p->comf_hi : 0;
    }
    for (i = 0; i < s->n; i++) {
        int n = notes[i];
        if (n == ARR_REST || s->part[i].crossing)
            continue;
        if (prev != ARR_REST && n > prev)
            return 0;
        prev = n;
    }
    bottom = notes[s->n - 1];
    for (i = 0; i < s->n - 1; i++)
        if (s->part[i].crossing && notes[i] != ARR_REST && bottom != ARR_REST && notes[i] < bottom)
            return 0;
    for (i = 0; i < s->n; i++)
        if (notes[i] != ARR_REST)
            sounding[ns++] = notes[i];
        else
            rests++;
    for (i = 1; i < ns; i++)                         /* sorted ascending, for minorNinths and crowding */
        for (j = i; j > 0 && sounding[j] < sounding[j - 1]; j--) {
            int t = sounding[j];
            sounding[j] = sounding[j - 1];
            sounding[j - 1] = t;
        }
    for (i = 0; i < ns; i++)
        for (j = i + 1; j < ns; j++) {
            int d = sounding[j] - sounding[i];
            if (d >= 13 && d % 12 == 1) {
                if (chord_has_seventh_flat9(chk_root, chk_mask) && m12(sounding[i] - chk_root) == 0 &&
                    m12(sounding[j] - chk_root) == 1)
                    flat9++;
                else if (soft)
                    clash++;
                else
                    return 0;
            }
        }
    for (i = 0; i < ns; i++)                         /* crowding: pairs under 30 Hz apart, unisons apart */
        for (j = i + 1; j < ns; j++) {
            float f;
            if (sounding[j] == sounding[i])
                continue;
            f = hz(sounding[j]) - hz(sounding[i]);
            if (f < 30.0f)
                crowd += 1.0f - f / 30.0f;
        }
    mvane_zero(c, sizeof *c);
    for (i = 0; i < (int)ARR_MAX_PARTS; i++)
        c->notes[i] = (int8_t)(i < s->n ? notes[i] : ARR_REST);
    c->tech = (uint8_t)tech;
    c->range = (uint8_t)imin(outside, 255);
    c->crowd = crowd;
    c->rests = (uint8_t)rests;
    c->flat9 = (uint8_t)flat9;
    c->clash = (uint8_t)clash;
    if (g->style == ARR_BARBERSHOP)
        c->ring = ring_cost(sounding, ns);
    return 1;
}

/* assign: a voicing (highest first) to the parts top-down; extra parts rest, extra notes are dropped */
static void assign(const vce *v, int nparts, int *notes)
{
    int i;
    for (i = 0; i < nparts; i++)
        notes[i] = i < v->n ? v->v[i] : ARR_REST;
}

typedef struct { int tech_override; } block_env;

/* blockCandidates: block techniques over one chord (chord tones and tensions) */
static void block_candidates(gen *g, int lead, int root, uint16_t mask, int label, sink_fn sink, void *env)
{
    const arr_section *s = g->sec;
    int pcs[4], notes[ARR_MAX_PARTS], np = s->n, gi;
    vce close, v;
    arr_cscale cs;
    arr_cand c;
#define ADD(T, VCE) do { v = (VCE); assign(&v, np, notes); \
        if (finish(g, label >= 0 ? label : (T), notes, root, mask, 0, &c)) sink(g, env, &c); } while (0)
    if (!block_members(root, mask, lead, pcs))
        return;
    if (close_below(lead, pcs, 4, &close)) {
        ADD(ARR_T_CLOSE, root_bass(close, root));
        ADD(ARR_T_DROP2, root_bass(drop(close, P2), root));
        ADD(ARR_T_DROP3, root_bass(drop(close, P3), root));
        ADD(ARR_T_DROP24, root_bass(drop(close, P2 | P4), root));
        if (np >= 5)
            ADD(ARR_T_FOUR, drop(close, P2));
    }
    if (np >= 3)                                     /* trio: the lead, a guide tone under it, the root in the bass */
        for (gi = 1; gi <= 3; gi += 2) {
            int gpc = pcs[gi], gn, bass, i;
            if (gpc == m12(lead))
                continue;
            gn = note_below(gpc, lead);
            bass = note_below(root, gn);
            for (i = 0; i < np; i++)
                notes[i] = i == 0 ? lead : i == 1 ? gn : i == np - 1 ? bass : ARR_REST;
            if (finish(g, label >= 0 ? label : ARR_T_TRIO, notes, root, mask, 0, &c))
                sink(g, env, &c);
        }
    cs = chord_scale_for(root, mask);
    if (cs.scale) {   /* five: the root in the baritone, four notes in drop 2 over it (the other members, a tension) */
        static const int PREF[7] = { 2, 9, 5, 6, 1, 3, 8 };
        int k, t = -1;
        for (k = 0; k < 7 && t < 0; k++) {
            int pc = m12(root + PREF[k]);
            if (has_pc(cs.tensions, pc) && pc != pcs[0] && pc != pcs[1] && pc != pcs[2] && pc != pcs[3] &&
                pc != m12(lead))
                t = pc;
        }
        /* (when a tension already stands in for the root, drop 2 over the root is this voicing) */
        if (t >= 0 && (pcs[0] == m12(root) || pcs[1] == m12(root) || pcs[2] == m12(root) || pcs[3] == m12(root))) {
            int up[4], nu = 0, r = m12(root);
            vce four;
            if (m12(lead) == r) {                    /* the root on top: the tension takes the fifth's place */
                up[nu++] = r;
                for (k = 0; k < 4; k++)
                    if (pcs[k] != r && k != 2 && nu < 3)
                        up[nu++] = pcs[k];
            } else
                for (k = 0; k < 4; k++)
                    if (pcs[k] != r && nu < 3)
                        up[nu++] = pcs[k];
            up[nu++] = t;
            if (close_below(lead, up, nu, &four))
                ADD(ARR_T_FIVE, root_bass(drop(four, P2), root));
        }
    }
    for (gi = 1; gi <= 3; gi += 2) {                 /* spread: root bass, guide tone (third or seventh) above it */
        if (pcs[gi] == m12(lead))
            continue;
        if (spread(lead, root, pcs, 4, pcs[gi], &v))
            ADD(ARR_T_SPREAD, v);
    }
    if (cs.scale && quartal(lead, cs.scale, imax(1, np - 1), g->opt->quartal_perfect_only, &v))
        ADD(ARR_T_QUARTAL, root_bass(v, root));
#undef ADD
}

/* unison: every part on the lead by octaves, as near its comfortable range as it goes */
static void unison(const arr_section *s, int li, int lead, int *out)
{
    int i;
    for (i = 0; i < s->n; i++) {
        const arr_part *p = &s->part[i];
        int n = lead;
        if (i < li)
            while (n < p->comf_lo && n + 12 <= p->hi)
                n += 12;
        if (i > li)
            while (n > p->comf_hi && n - 12 >= p->lo)
                n -= 12;
        out[i] = n;
    }
    for (i = li + 1; i < s->n; i++)
        if (out[i] > out[i - 1])
            out[i] = out[i - 1];
    for (i = li - 1; i >= 0; i--)
        if (out[i] < out[i + 1])
            out[i] = out[i + 1];
}

/* ── barbershop (§16) ── */

typedef struct { int pcs[5], n, triad; } bb_members;

/* barbershopMembers: the members a barbershop voicing must cover; a lead on a tension replaces the fifth (an 11th
 * the third) */
static int barbershop_members(int root, uint16_t mask, int lead_pc, bb_members *m)
{
    int r = m12(root), third, fifth, seventh, lead, i, mem[5], nm = 0, replaces;
    uint16_t iv = intervals_above(r, mask);
#define H(i) ((iv >> (i)) & 1u)
    third = H(4) ? 4 : H(3) ? 3 : H(5) ? 5 : H(2) ? 2 : 4;
    fifth = H(7) ? 7 : H(6) ? 6 : H(8) ? 8 : 7;
    seventh = H(10) ? 10 : H(11) ? 11 : (fifth == 6 && H(9)) ? 9 : -1;
    mem[nm++] = 0;
    mem[nm++] = third;
    mem[nm++] = fifth;
    if (seventh >= 0)
        mem[nm++] = seventh;
    if (seventh < 0 && H(9))
        mem[nm++] = 9;                               /* a sixth chord keeps its sixth */
    lead = m12(lead_pc - r);
    for (i = 0; i < nm; i++)
        if (mem[i] == lead)
            goto done;
    {
        arr_cscale cs = chord_scale_for(r, mask);
        if (!H(lead) && !has_pc(cs.tensions, lead_pc))
            return 0;
    }
#undef H
    replaces = lead == 5 ? third : fifth;
    for (i = 0; i < nm; i++)
        if (mem[i] == replaces)
            mem[i] = lead;
done:
    m->n = nm;
    m->triad = nm == 3;
    for (i = 0; i < nm; i++)
        m->pcs[i] = m12(mem[i] + r);
    return 1;
}

/* barbershopVoicings: bass on the root or fifth, tenor above the lead within an octave, baritone completing the
 * chord above or below the lead. label < 0: bb-root or bb-fifth by the bass. keep_lead 0: the voicing is built
 * under a neighbour `lead` and the real lead (ctx) swapped in (bb-passing). */
static void barbershop_voicings(gen *g, int lead, int root, uint16_t mask, int label, int keep_lead, sink_fn sink,
                                void *env)
{
    const arr_section *s = g->sec;
    const arr_part *tp = &s->part[0], *bp = &s->part[2], *sp = &s->part[3];
    bb_members m;
    int r = m12(root), fifth_pc = -1, bi, i, bass, tenor, bari, ti, ri;
    if (s->n != 4 || g->li != 1 || !barbershop_members(root, mask, lead, &m))
        return;
    for (i = 0; i < m.n && fifth_pc < 0; i++) {
        int d = m12(m.pcs[i] - r);
        if (d == 6 || d == 7 || d == 8)
            fifth_pc = m.pcs[i];
    }
    for (bi = 0; bi < 2; bi++) {
        int bass_pc = bi == 0 ? r : fifth_pc, in = 0, hi;
        if (bass_pc < 0)
            continue;
        for (i = 0; i < m.n; i++)
            in |= m.pcs[i] == bass_pc;
        if (!in)
            continue;
        hi = imin(sp->hi, lead - 1);
        for (bass = sp->lo + m12(bass_pc - sp->lo); bass <= hi; bass += 12)
            for (ti = 0; ti < m.n; ti++) {
                int tlo = imax(tp->lo, lead + 1), thi = imin(tp->hi, lead + 12);
                for (tenor = tlo + m12(m.pcs[ti] - tlo); tenor <= thi; tenor += 12)
                    for (ri = 0; ri < m.n; ri++) {
                        int rlo = imax(bp->lo, bass + 1);
                        for (bari = rlo + m12(m.pcs[ri] - rlo); bari <= bp->hi; bari += 12) {
                            int pcs4[4], count[12] = { 0 }, all = 1, k, notes[4], sorted[4], j;
                            arr_cand c;
                            if (bari == lead || bari == tenor)
                                continue;
                            pcs4[0] = m12(tenor);
                            pcs4[1] = m12(lead);
                            pcs4[2] = m12(bari);
                            pcs4[3] = m12(bass);
                            for (k = 0; k < 4; k++)
                                count[pcs4[k]]++;
                            for (k = 0; k < m.n; k++)
                                all &= count[m.pcs[k]] > 0;
                            if (!all || count[m.pcs[1]] > 1)  /* complete; never double the third */
                                continue;
                            notes[0] = tenor;
                            notes[1] = keep_lead ? lead : g->ctx->lead;
                            notes[2] = bari;
                            notes[3] = bass;
                            if (!finish(g, label >= 0 ? label : bass_pc == r ? ARR_T_BB_ROOT : ARR_T_BB_FIFTH,
                                        notes, root, mask, 0, &c))
                                continue;
                            c.double5 = (uint8_t)(fifth_pc >= 0 && count[fifth_pc] > 1);
                            sorted[0] = tenor;
                            sorted[1] = g->ctx->lead;
                            sorted[2] = bari;
                            sorted[3] = bass;
                            for (k = 1; k < 4; k++)
                                for (j = k; j > 0 && sorted[j] > sorted[j - 1]; j--) {
                                    int t = sorted[j];
                                    sorted[j] = sorted[j - 1];
                                    sorted[j - 1] = t;
                                }
                            c.gap = (uint8_t)(imax(0, sorted[0] - sorted[1] - 12) + imax(0, sorted[1] - sorted[2] - 12)
                                              + imax(0, sorted[2] - sorted[3] - 19));
                            c.bari_above = (uint8_t)(bari > lead);
                            sink(g, env, &c);
                        }
                    }
            }
    }
}

static void sink_passing(gen *g, void *env, arr_cand *c)  /* a passing voicing only when the tenor stays above */
{
    (void)env;
    if (c->notes[0] > g->ctx->lead)
        push(g, c);
}

/* barbershopCandidates */
static void barbershop_candidates(gen *g)
{
    const note_ctx *x = g->ctx;
    int d;
    barbershop_voicings(g, x->lead, x->chord.root, x->chord.mask, -1, 1, sink_push, 0);
    if (x->category != CAT_APPROACH)
        return;
    for (d = -2; d <= 2; d++) {                      /* passing: the others hold the chord while the lead moves */
        int nb = x->lead + d;
        if (d == 0 || !has_pc(x->chord.mask, nb))
            continue;
        barbershop_voicings(g, nb, x->chord.root, x->chord.mask, ARR_T_BB_PASSING, 0, sink_passing, 0);
    }
    if (x->has_next) {                               /* the lead in the next chord's dominant seventh */
        int dr = m12(x->next_chord.root + 7);
        uint16_t dom = rotl12((uint16_t)(BIT(0) | BIT(4) | BIT(7) | BIT(10)), dr);
        barbershop_voicings(g, x->lead, dr, dom, ARR_T_BB_DOMINANT, 1, sink_push, 0);
    }
}

/* ── SATB (§18) ── */

typedef struct { int root, third, fifth, seventh; } roles;  /* seventh -1: a triad */

/* chordRoles */
static roles chord_roles(int root, uint16_t mask)
{
    roles r;
    int rt = m12(root), third, fifth, seventh;
    uint16_t iv = intervals_above(rt, mask);
#define H(i) ((iv >> (i)) & 1u)
    third = H(4) ? 4 : H(3) ? 3 : H(5) ? 5 : H(2) ? 2 : 4;
    fifth = H(7) ? 7 : H(6) ? 6 : H(8) ? 8 : 7;
    seventh = H(10) ? 10 : H(11) ? 11 : (fifth == 6 && third == 3 && H(9)) ? 9 : -1;
#undef H
    r.root = rt;
    r.third = m12(rt + third);
    r.fifth = m12(rt + fifth);
    r.seventh = seventh < 0 ? -1 : m12(rt + seventh);
    return r;
}

/* leadingTonePc: the third of a dominant seventh, or of a major triad whose next root is a fourth up; -1 if none */
static int leading_tone_pc(const arr_chord *c, const arr_chord *next)
{
    roles r = chord_roles(c->root, c->mask);
    int dom7, resolves;
    if (m12(r.third - r.root) != 4)
        return -1;
    dom7 = r.seventh >= 0 && m12(r.seventh - r.root) == 10;
    resolves = next != 0 && m12(next->root - r.root) == 5;
    return dom7 || resolves ? r.third : -1;
}

/* satbCandidates: alto, tenor and bass on chord members under the soprano, the chord complete (a fifth may go) */
static void satb_candidates(gen *g, arr_chord *voiced)
{
    const arr_section *s = g->sec;
    const note_ctx *x = g->ctx;
    const arr_part *ap = &s->part[1], *tp = &s->part[2], *bp = &s->part[3];
    arr_chord chord = x->chord;
    roles r;
    int sop = x->lead, sp = m12(sop), members[4], nm, sop_member = 0, lt, bi, ti, ai, bass, tenor, alto, i;
    if (s->n != 4)
        return;
    r = chord_roles(chord.root, chord.mask);
    if (r.seventh >= 0 && m12(r.seventh - r.root) == 11 && sp == r.root) {
        int six = m12(r.root + 9);                   /* the sixth for a major seventh under a root on top */
        chord.mask = (uint16_t)((chord.mask & ~(1u << r.seventh)) | (1u << six));
        r.seventh = six;
    }
    *voiced = chord;
    nm = 0;
    members[nm++] = r.root;
    members[nm++] = r.third;
    members[nm++] = r.fifth;
    if (r.seventh >= 0)
        members[nm++] = r.seventh;
    for (i = 0; i < nm; i++)
        sop_member |= members[i] == sp;
    lt = leading_tone_pc(&chord, x->has_next ? &x->next_chord : 0);
    for (bi = 0; bi < nm; bi++) {
        int bpc = members[bi], bhi = imin(bp->hi, sop - 1);
        for (bass = bp->lo + m12(bpc - bp->lo); bass <= bhi; bass += 12)
            for (ti = 0; ti < nm; ti++) {
                int tlo = imax(tp->lo, bass + 1), thi = imin(imin(tp->hi, bass + 19), sop - 1);
                for (tenor = tlo + m12(members[ti] - tlo); tenor <= thi; tenor += 12)
                    for (ai = 0; ai < nm; ai++) {
                        int alo = imax(imax(ap->lo, tenor + 1), imax(sop - 12, tenor));
                        int ahi = imin(imin(ap->hi, sop - 1), tenor + 12);
                        for (alto = alo + m12(members[ai] - alo); alto <= ahi; alto += 12) {
                            int count[12] = { 0 }, notes[4], tech, omit5, double3, double5;
                            arr_cand c;
                            if (sop_member)
                                count[sp]++;
                            count[m12(alto)]++;
                            count[m12(tenor)]++;
                            count[m12(bass)]++;
                            if (!count[r.root] || !count[r.third] || (r.seventh >= 0 && !count[r.seventh]))
                                continue;
                            if (r.seventh >= 0 && count[r.seventh] > 1)
                                continue;
                            if (lt >= 0 && count[lt] > 1)
                                continue;
                            omit5 = !count[r.fifth];
                            double3 = count[r.third] > 1;
                            double5 = count[r.fifth] > 1;
                            tech = !sop_member ? ARR_T_SATB_PASSING : bpc == r.root ? ARR_T_SATB_ROOT
                                   : bpc == r.third ? ARR_T_SATB_INV1 : bpc == r.fifth ? ARR_T_SATB_INV2
                                   : ARR_T_SATB_INV3;
                            notes[0] = sop;
                            notes[1] = alto;
                            notes[2] = tenor;
                            notes[3] = bass;
                            if (!finish(g, tech, notes, chord.root, chord.mask, !sop_member, &c))
                                continue;
                            c.omit5 = (uint8_t)omit5;
                            c.double3 = (uint8_t)double3;
                            c.double5 = (uint8_t)double5;
                            c.top_second = (uint8_t)(sop - alto == 1);
                            c.has_chord = 1;
                            push(g, &c);
                        }
                    }
            }
    }
}

/* ── approaches (§6.2) ── */

typedef struct { int delta; int root; uint16_t mask; uint16_t scale; int dia_ok; } app_env;

static void sink_chromatic(gen *g, void *env, arr_cand *t)  /* the next voicing moved by the lead's half step */
{
    app_env *e = (app_env *)env;
    int notes[ARR_MAX_PARTS], i;
    arr_cand c;
    if (t->tech != ARR_T_CLOSE && t->tech != ARR_T_DROP2 && t->tech != ARR_T_DROP24)
        return;
    for (i = 0; i < g->sec->n; i++)
        notes[i] = t->notes[i] == ARR_REST ? ARR_REST : t->notes[i] + e->delta;
    if (finish(g, ARR_T_APP_CHROMATIC, notes, m12(e->root + e->delta), rotl12(e->mask, e->delta), 0, &c))
        push(g, &c);
}
static int scale_steps(uint16_t scale, int n, int k)        /* the note k scale steps from n */
{
    int x = n, dir = isign(k), s;
    for (s = 0; s < (k < 0 ? -k : k); s++)
        do
            x += dir;
        while (!has_pc(scale, x));
    return x;
}
/* the next voicing moved a scale step, the root of this note's chord in the baritone under it */
static void sink_diatonic(gen *g, void *env, arr_cand *t)
{
    app_env *e = (app_env *)env;
    int notes[ARR_MAX_PARTS], i, dir = isign(e->delta), np = g->sec->n, low = 1000;
    arr_cand c;
    if (t->tech != ARR_T_CLOSE && t->tech != ARR_T_DROP2)
        return;
    if (!e->dia_ok)
        return;
    for (i = 0; i < np - 1; i++) {
        notes[i] = t->notes[i] == ARR_REST ? ARR_REST : scale_steps(e->scale, t->notes[i], dir);
        if (notes[i] != ARR_REST && notes[i] < low)
            low = notes[i];
    }
    notes[np - 1] = note_below(g->ctx->chord.root, low);
    if (finish(g, ARR_T_APP_DIATONIC, notes, g->ctx->chord.root, g->ctx->chord.mask, 0, &c))
        push(g, &c);
}

/* approachCandidates: a lead outside the chord */
static void approach_candidates(gen *g)
{
    const note_ctx *x = g->ctx;
    int notes[ARR_MAX_PARTS], dim[4], k;
    vce close, v;
    arr_cand c;
    if (x->has_next) {
        app_env e;
        arr_cscale cs = chord_scale_for(x->chord.root, x->chord.mask);
        e.delta = x->lead - x->next_lead;
        e.root = x->next_chord.root;
        e.mask = x->next_chord.mask;
        e.scale = cs.scale;
        if (e.delta == 1 || e.delta == -1)
            block_candidates(g, x->next_lead, x->next_chord.root, x->next_chord.mask, -1, sink_chromatic, &e);
        if (cs.scale && has_pc(cs.scale, x->lead) && e.delta <= 2 && e.delta >= -2) {
            e.dia_ok = scale_steps(cs.scale, x->next_lead, isign(e.delta)) == x->lead;
            block_candidates(g, x->next_lead, x->next_chord.root, x->next_chord.mask, -1, sink_diatonic, &e);
        }
        {                                            /* the lead in the next chord's V7 (with b9) */
            int dr = m12(x->next_chord.root + 7);
            uint16_t dom = rotl12((uint16_t)(BIT(0) | BIT(4) | BIT(7) | BIT(10) | BIT(1)), dr);
            block_candidates(g, x->lead, dr, dom, ARR_T_APP_DOMINANT, sink_push, 0);
        }
    }
    for (k = 0; k < 4; k++)                          /* a diminished seventh on the lead, the bass held */
        dim[k] = m12(x->lead + 3 * k);
    if (close_below(x->lead, dim, 4, &close)) {
        assign((v = root_bass(close, x->chord.root), &v), g->sec->n, notes);
        if (finish(g, ARR_T_APP_DIMINISHED, notes, x->chord.root, x->chord.mask, 0, &c))
            push(g, &c);
        assign((v = root_bass(drop(close, P2), x->chord.root), &v), g->sec->n, notes);
        if (finish(g, ARR_T_APP_DIMINISHED, notes, x->chord.root, x->chord.mask, 0, &c))
            push(g, &c);
    }
}

/* candidatesFor: all candidates for one note */
static void candidates_for(gen *g, arr_chord *voiced, uint8_t *used)
{
    const note_ctx *x = g->ctx;
    int notes[ARR_MAX_PARTS];
    unsigned i;
    arr_cand c;
    *voiced = x->chord;
    if (g->style == ARR_BARBERSHOP)
        barbershop_candidates(g);
    else if (g->style == ARR_SATB)
        satb_candidates(g, voiced);
    else if (x->category == CAT_APPROACH)
        approach_candidates(g);
    else
        block_candidates(g, x->lead, x->chord.root, x->chord.mask, -1, sink_push, 0);
    if (g->style == ARR_SOLI || !g->raw) {
        unison(g->sec, g->li, x->lead, notes);
        if (finish(g, ARR_T_UNISON, notes, x->chord.root, x->chord.mask, 0, &c))
            push(g, &c);
    }
    if (!g->raw) {                                   /* nothing fits these ranges: the lead alone */
        mvane_zero(&c, sizeof c);
        for (i = 0; i < ARR_MAX_PARTS; i++)
            c.notes[i] = (int8_t)((int)i == g->li ? x->lead : ARR_REST);
        c.tech = ARR_T_UNISON;
        c.rests = (uint8_t)(g->sec->n - 1);
        push(g, &c);
    }
    for (i = 0; i < g->n; i++)
        used[g->out[i].tech] = 1;
}

/* categorize */
static int categorize(int lead, const arr_chord *c)
{
    int pcs[4];
    if (has_pc(c->mask, lead))
        return CAT_CHORD_TONE;
    return block_members(c->root, c->mask, lead, pcs) ? CAT_TENSION : CAT_APPROACH;
}

/* ───────────────────────── search.ts ───────────────────────── */

static float node_cost(const float *w, const arr_cand *c, int bucket)  /* dot(w, features), the suite's order */
{
    float s = w[ARR_F_TECH + 3 * c->tech + bucket];
    s += w[ARR_F_RANGE] * (float)c->range;
    s += w[ARR_F_CROWD] * c->crowd;
    s += w[ARR_F_RESTS] * (float)c->rests;
    s += w[ARR_F_FLAT9] * (float)c->flat9;
    s += w[ARR_F_RING] * c->ring;
    s += w[ARR_F_CLASH] * (float)c->clash;
    s += w[ARR_F_DOUBLE5] * (float)c->double5;
    s += w[ARR_F_GAP] * (float)c->gap;
    s += w[ARR_F_BARI_ABOVE] * (float)c->bari_above;
    s += w[ARR_F_OMIT5] * (float)c->omit5;
    s += w[ARR_F_DOUBLE3] * (float)c->double3;
    s += w[ARR_F_TOP_SECOND] * (float)c->top_second;
    return s;
}
static void node_add(float *acc, const arr_cand *c, int bucket)        /* addInto(acc, features) */
{
    acc[ARR_F_TECH + 3 * c->tech + bucket] += 1.0f;
    acc[ARR_F_RANGE] += (float)c->range;
    acc[ARR_F_CROWD] += c->crowd;
    acc[ARR_F_RESTS] += (float)c->rests;
    acc[ARR_F_FLAT9] += (float)c->flat9;
    acc[ARR_F_RING] += c->ring;
    acc[ARR_F_CLASH] += (float)c->clash;
    acc[ARR_F_DOUBLE5] += (float)c->double5;
    acc[ARR_F_GAP] += (float)c->gap;
    acc[ARR_F_BARI_ABOVE] += (float)c->bari_above;
    acc[ARR_F_OMIT5] += (float)c->omit5;
    acc[ARR_F_DOUBLE3] += (float)c->double3;
    acc[ARR_F_TOP_SECOND] += (float)c->top_second;
}

typedef struct { int n; uint8_t idx[12]; float v[12]; } tfeat;   /* a transition's features, in the suite's order */
static void tf_set(tfeat *t, int f, float v)
{
    t->idx[t->n] = (uint8_t)f;
    t->v[t->n++] = v;
}

static int family(int t)
{
    if ((t >= ARR_T_APP_CHROMATIC && t <= ARR_T_APP_DIMINISHED) || t == ARR_T_BB_PASSING || t == ARR_T_BB_DOMINANT)
        return -1;                                   /* "approach" */
    if (t == ARR_T_BB_ROOT || t == ARR_T_BB_FIFTH)
        return -2;                                   /* "bb" */
    return t;
}

/* transitionFeatures: moving from one candidate to the next (`lead` the melody's part) */
static void transition_features(const arr_cand *a, const arr_cand *b, int n, int lead, tfeat *t)
{
    int motion = 0, leap = 0, divisi = 0, parallel = 0, i, j, fa, fb;
    for (i = 0; i < n; i++) {
        int x = a->notes[i], y = b->notes[i];
        if (i == lead)
            continue;
        if ((x == ARR_REST) != (y == ARR_REST))
            divisi++;
        if (x != ARR_REST && y != ARR_REST) {
            int d = mvane_abs(y - x);
            motion += d;
            if (d > 7)
                leap++;
        }
    }
    if (!(a->tech == ARR_T_UNISON && b->tech == ARR_T_UNISON))
        for (i = 0; i < n - 1; i++)                  /* parallel octaves between two upper parts (not the bass) */
            for (j = i + 1; j < n - 1; j++) {
                int a1 = a->notes[i], a2 = a->notes[j], b1 = b->notes[i], b2 = b->notes[j];
                if (a1 == ARR_REST || a2 == ARR_REST || b1 == ARR_REST || b2 == ARR_REST || a1 == b1)
                    continue;
                if ((a1 - a2) % 12 == 0 && (b1 - b2) % 12 == 0 && a1 != a2)
                    parallel++;
            }
    fa = family(a->tech);
    fb = family(b->tech);
    t->n = 0;
    tf_set(t, ARR_F_MOTION, (float)motion);
    tf_set(t, ARR_F_LEAP, (float)leap);
    tf_set(t, ARR_F_DIVISI, (float)divisi);
    tf_set(t, ARR_F_PARALLEL, (float)parallel);
    tf_set(t, ARR_F_SWITCH, (float)(fa != -1 && fb != -1 && fa != fb));
}

/* augmentedSecond: the raised leading tone and the sixth below it in minor (no spelled notes to go by) */
static int augmented_second(int from, int to, const arr_chord *ca, const arr_chord *cb)
{
    const arr_chord *cs[2];
    int lo = imin(from, to), hi = imax(from, to), minorish = 0, k;
    cs[0] = ca;
    cs[1] = cb;
    for (k = 0; k < 2; k++)
        if (cs[k]) {
            roles r = chord_roles(cs[k]->root, cs[k]->mask);
            minorish |= m12(r.third - r.root) == 3;
        }
    if (!minorish)
        return 0;
    for (k = 0; k < 2; k++)
        if (cs[k]) {
            int lt = leading_tone_pc(cs[k], 0);
            if (lt >= 0 && m12(hi) == lt && hi - lo == 3)
                return 1;
        }
    return 0;
}

/* satbTransition: chorale voice leading from one chord to the next */
static void satb_transition(const arr_cand *a, const arr_cand *b, int n, const arr_chord *ca, const arr_chord *cb,
                            tfeat *t)
{
    float motion = 0, par58 = 0, hidden58 = 0, overlap = 0, lt_cost = 0, sev = 0, inner = 0, awkward = 0,
          bassm = 0, outer = 0, move = 0;
    int x[ARR_MAX_PARTS], y[ARR_MAX_PARTS], i, j, passing = b->tech == ARR_T_SATB_PASSING, rest = 0;
    t->n = 0;
    for (i = 0; i < n; i++) {
        x[i] = a->notes[i];
        y[i] = b->notes[i];
        rest |= x[i] == ARR_REST || y[i] == ARR_REST;
    }
    if (!a->has_chord)
        ca = 0;
    if (!b->has_chord)
        cb = 0;
    if (!rest) {
        for (i = 0; i < n; i++) {
            int d = y[i] - x[i], ad = mvane_abs(d);
            if (i == n - 1)
                bassm += (float)ad;
            else if (i > 0)
                motion += (float)ad;
            if (i > 0 && i < n - 1 && ad > 5)
                inner += 1.0f;
            if (i > 0 && (ad == 6 || (ad == 3 && augmented_second(x[i], y[i], ca, cb))))
                awkward += 1.0f;
            if (i > 0 && y[i] > x[i - 1])
                overlap += 1.0f;
            if (i < n - 1 && y[i] < x[i + 1])
                overlap += 1.0f;
        }
        for (i = 0; i < n; i++)
            for (j = i + 1; j < n; j++) {
                int di = y[i] - x[i], dj = y[j] - x[j], before, after;
                if (di == 0 || dj == 0 || isign(di) != isign(dj))
                    continue;
                before = m12(x[i] - x[j]);
                after = m12(y[i] - y[j]);
                if ((after == 0 || after == 7) && before == after)
                    par58 += 1.0f;
                else if (i == 0 && j == n - 1 && (after == 0 || after == 7) && mvane_abs(di) > 2)
                    hidden58 += 1.0f;
            }
        if (passing)
            for (i = 1; i < n; i++)
                if (y[i] != x[i])
                    move += 1.0f;
        {
            int ds = y[0] - x[0], db = y[n - 1] - x[n - 1];
            if (ds != 0 && db != 0 && isign(ds) == isign(db))
                outer += 1.0f;
        }
        if (ca && cb && (ca->root != cb->root || ca->id != cb->id)) {  /* resolutions, when the chord changes */
            int lt = leading_tone_pc(ca, cb), sv = chord_roles(ca->root, ca->mask).seventh;
            for (i = 1; i < n; i++) {               /* the soprano is the melody: it goes where it goes */
                int pc = m12(x[i]), d = y[i] - x[i];
                if (lt >= 0 && pc == lt && m12(cb->root - lt) == 1 && d != 1)
                    lt_cost += i == n - 1 ? 1.0f : 0.5f;
                if (sv >= 0 && pc == sv && !(d == -1 || d == -2) && !(d == 0 && has_pc(cb->mask, pc)))
                    sev += 1.0f;
            }
        }
    }
    tf_set(t, ARR_F_MOTION, motion);
    tf_set(t, ARR_F_PAR58, par58);
    tf_set(t, ARR_F_HIDDEN58, hidden58);
    tf_set(t, ARR_F_OVERLAP, overlap);
    tf_set(t, ARR_F_LEADING_TONE, lt_cost);
    tf_set(t, ARR_F_SEVENTH_RES, sev);
    tf_set(t, ARR_F_INNER_LEAP, inner);
    tf_set(t, ARR_F_AWKWARD, awkward);
    tf_set(t, ARR_F_BASS_MOTION, bassm);
    tf_set(t, ARR_F_OUTER_SIMILAR, outer);
    if (!rest && passing)
        tf_set(t, ARR_F_MOVE_ON_PASSING, move);
}

typedef struct { const arr_section *sec; int li, style; const arr_scratch *s; } tctx;
static void trans(const tctx *c, int i, const arr_cand *a, const arr_cand *b, tfeat *t)  /* note i-1 to note i */
{
    if (c->style == ARR_SATB)
        satb_transition(a, b, c->sec->n, &c->s->chord[i - 1], &c->s->chord[i], t);
    else
        transition_features(a, b, c->sec->n, c->li, t);
}
static float tf_cost(const float *w, const tfeat *t)
{
    float s = 0.0f;
    int k;
    for (k = 0; k < t->n; k++)
        s += w[t->idx[k]] * t->v[k];
    return s;
}
static void tf_add(float *acc, const tfeat *t)
{
    int k;
    for (k = 0; k < t->n; k++)
        acc[t->idx[k]] += t->v[k];
}

/* search: Viterbi over every note's candidates, and a backward pass for the best path through each one */
static float viterbi(const tctx *c, arr_scratch *s, unsigned n, const float *w, uint8_t *path)
{
    unsigned i, a, b, end = 0;
    tfeat t;
    for (a = 0; a < s->count[0]; a++)
        s->alpha[0][a] = s->cand[0][a].node;
    for (i = 1; i < n; i++)
        for (b = 0; b < s->count[i]; b++) {
            float best = 3.0e38f;
            unsigned arg = 0;
            for (a = 0; a < s->count[i - 1]; a++) {
                float v;
                trans(c, (int)i, &s->cand[i - 1][a], &s->cand[i][b], &t);
                v = s->alpha[i - 1][a] + tf_cost(w, &t);
                if (v < best) {
                    best = v;
                    arg = a;
                }
            }
            s->alpha[i][b] = best + s->cand[i][b].node;
            s->back[i][b] = (uint8_t)arg;
        }
    for (b = 0; b < s->count[n - 1]; b++)
        s->beta[n - 1][b] = 0.0f;
    for (i = n - 1; i-- > 0;)
        for (a = 0; a < s->count[i]; a++) {
            float best = 3.0e38f;
            for (b = 0; b < s->count[i + 1]; b++) {
                float v;
                trans(c, (int)i + 1, &s->cand[i][a], &s->cand[i + 1][b], &t);
                v = tf_cost(w, &t) + s->cand[i + 1][b].node + s->beta[i + 1][b];
                if (v < best)
                    best = v;
            }
            s->beta[i][a] = best;
        }
    for (b = 1; b < s->count[n - 1]; b++)
        if (s->alpha[n - 1][b] < s->alpha[n - 1][end])
            end = b;
    path[n - 1] = (uint8_t)end;
    for (i = n - 1; i > 0; i--)
        path[i - 1] = s->back[i][path[i]];
    return s->alpha[n - 1][end];
}

/* ───────────────────────── arrange.ts ───────────────────────── */

/* chordFor: the frame a note is heard against, the one in force at its onset (the last starting at or before it:
 * past the end, the last frame; before the first, the first); an anticipation (starting just before a change and
 * holding across it, by at most half its length and half a beat, on a member of the next chord) takes the next one */
static unsigned chord_for(const arr_note *nt, const arr_frame *fr, unsigned nf, unsigned tpb, int anticipation)
{
    unsigned i, f = 0;
    for (i = 0; i < nf; i++)
        if (fr[i].start <= nt->start)
            f = i;
    if (anticipation && f + 1 < nf && nt->start < fr[f].end && nt->start + nt->dur > fr[f].end) {
        uint32_t before = fr[f].end - nt->start;        /* > 0: only a note that starts before a change */
        if (2 * before <= nt->dur && 2 * before <= tpb && has_pc(fr[f + 1].chord.mask, nt->pitch))
            return f + 1;
    }
    return f;
}

static int same_pitches(const int8_t *a, const int8_t *b, unsigned n)
{
    unsigned k;
    for (k = 0; k < n; k++)
        if (a[k] != b[k])
            return 0;
    return 1;
}

int arr_arrange(const arr_note *melody, unsigned n, const arr_frame *frames, unsigned nframes,
                const arr_options *opt_in, arr_scratch *s, arr_result *out)
{
    static const arr_options DEFAULTS = { 0, 0, 0, 0, 0, 0, 0 };
    const arr_options *opt = opt_in ? opt_in : &DEFAULTS;
    const arr_section *sec = opt->section ? opt->section : &ARR_SAX_SOLI;
    unsigned tpb = opt->tpb ? opt->tpb : 480u, i, j, m = 0, k;
    int li = lead_index(sec), shift = 0;
    float w[ARR_NFEAT], cost;
    uint8_t path[ARR_MAX_NOTES];
    tctx tc;
    tfeat t;
    if (opt->weights)
        mvane_copy(w, opt->weights, sizeof w);
    else
        arr_default_weights(w);
    mvane_zero(out, sizeof *out);
    if (!nframes)
        return ARR_ERR_NO_FRAMES;
    /* monophonic: the highest note at each onset (the first of equals), cut where the next one starts */
    for (i = 0; i < n; i++) {
        for (j = 0; j < m && out->note[j].start != melody[i].start; j++)
            ;
        if (j < m) {
            if (melody[i].pitch > out->note[j].lead) {
                out->note[j].lead = melody[i].pitch;
                out->note[j].dur = melody[i].dur;
                out->note[j].vel = melody[i].vel;
            }
            continue;
        }
        if (m >= ARR_MAX_NOTES)
            return ARR_ERR_TOO_LONG;
        out->note[m].start = melody[i].start;
        out->note[m].dur = melody[i].dur;
        out->note[m].lead = melody[i].pitch;
        out->note[m].vel = melody[i].vel;
        m++;
    }
    if (!m)
        return ARR_ERR_EMPTY;
    for (i = 1; i < m; i++)                          /* stable sort by onset */
        for (j = i; j > 0 && out->note[j].start < out->note[j - 1].start; j--) {
            arr_voiced x = out->note[j];
            out->note[j] = out->note[j - 1];
            out->note[j - 1] = x;
        }
    for (i = 0; i < m; i++) {
        uint32_t end = out->note[i].start + out->note[i].dur;
        if (i + 1 < m && out->note[i + 1].start < end)
            end = out->note[i + 1].start;
        out->note[i].dur = end - out->note[i].start > 0 ? end - out->note[i].start : 1;
    }
    out->n = (uint8_t)m;
    if (!opt->no_fit_lead) {                         /* octaveFit: only a line that doesn't fit the lead's range */
        const arr_part *p = &sec->part[li];
        int lo = 127, hi = 0;
        for (i = 0; i < m; i++) {
            lo = imin(lo, out->note[i].lead);
            hi = imax(hi, out->note[i].lead);
        }
        if (lo < p->lo || hi > p->hi)
            shift = floordiv(p->comf_lo + p->comf_hi - lo - hi + 12, 24) * 12;  /* Math.round of the half-sum gap */
    }
    out->shift = (int8_t)shift;
    for (i = 0; i < m; i++)
        out->note[i].lead = (uint8_t)(out->note[i].lead + shift);
    for (i = 0; i < m; i++) {
        arr_note nt;
        nt.start = out->note[i].start;
        nt.dur = out->note[i].dur;
        nt.pitch = out->note[i].lead;
        nt.vel = out->note[i].vel;
        s->frame[i] = (uint8_t)chord_for(&nt, frames, nframes, tpb, !opt->no_anticipation);
        out->note[i].chord = s->frame[i];
        s->bucket[i] = (uint8_t)(nt.dur < tpb ? 0 : nt.dur < 2 * tpb ? 1 : 2);
    }
    mvane_zero(s->used, sizeof s->used);
    for (i = 0; i < m; i++) {                        /* every note's candidates */
        note_ctx x;
        gen g;
        x.lead = out->note[i].lead;
        x.bucket = s->bucket[i];
        x.chord = frames[s->frame[i]].chord;
        x.category = categorize(x.lead, &x.chord);
        x.has_next = i + 1 < m;
        x.next_lead = x.has_next ? out->note[i + 1].lead : 0;
        x.next_chord = x.has_next ? frames[s->frame[i + 1]].chord : x.chord;
        g.sec = sec;
        g.li = li;
        g.style = sec->style;
        g.opt = opt;
        g.ctx = &x;
        g.out = s->cand[i];
        g.n = g.raw = 0;
        g.truncated = 0;
        candidates_for(&g, &s->chord[i], s->used);
        s->count[i] = (uint8_t)g.n;
        out->truncated |= g.truncated;
        for (k = 0; k < g.n; k++)
            s->cand[i][k].node = node_cost(w, &s->cand[i][k], s->bucket[i]);
    }
    tc.sec = sec;
    tc.li = li;
    tc.style = sec->style;
    tc.s = s;
    cost = viterbi(&tc, s, m, w, path);
    out->cost = cost;
    for (i = 0; i < m; i++) {                        /* the trace, and the path's feature totals */
        arr_voiced *v = &out->note[i];
        const arr_cand *c = &s->cand[i][path[i]];
        unsigned ri = ARR_MAX_CANDS;
        float through_c = s->alpha[i][path[i]] + s->beta[i][path[i]];
        v->tech = c->tech;
        v->cands = s->count[i];
        for (k = 0; k < ARR_MAX_PARTS; k++)
            v->pitch[k] = c->notes[k];
        node_add(out->features, c, s->bucket[i]);
        if (i > 0) {
            trans(&tc, (int)i, &s->cand[i - 1][path[i - 1]], c, &t);
            tf_add(out->features, &t);
        }
        for (k = 0; k < s->count[i]; k++)
            if (k != path[i] && (ri == ARR_MAX_CANDS ||
                                 s->alpha[i][k] + s->beta[i][k] < s->alpha[i][ri] + s->beta[i][ri]))
                ri = k;
        v->runner_tech = ARR_NTECH;
        v->decided = -1;
        for (k = 0; k < ARR_MAX_PARTS; k++)
            v->runner_pitch[k] = ARR_REST;
        if (ri < ARR_MAX_CANDS) {                    /* what decided it: the feature counting most against it */
            const arr_cand *r = &s->cand[i][ri];
            float fc[ARR_NFEAT], fr[ARR_NFEAT], best = 0.0f;
            const arr_cand *x;
            unsigned q;
            v->runner_tech = r->tech;
            for (k = 0; k < ARR_MAX_PARTS; k++)
                v->runner_pitch[k] = r->notes[k];
            v->margin = s->alpha[i][ri] + s->beta[i][ri] - through_c;
            for (q = 0; q < 2; q++) {
                float *acc = q ? fr : fc;
                x = q ? r : c;
                mvane_zero(acc, sizeof fc);
                node_add(acc, x, s->bucket[i]);
                if (i > 0) {
                    trans(&tc, (int)i, &s->cand[i - 1][path[i - 1]], x, &t);
                    tf_add(acc, &t);
                }
                if (i + 1 < m) {
                    trans(&tc, (int)i + 1, x, &s->cand[i + 1][path[i + 1]], &t);
                    tf_add(acc, &t);
                }
            }
            for (k = 0; k < ARR_NFEAT; k++) {  /* two features counting the same: the first here (the suite's
                                                   * own order of keys may pick the other) */
                float d = w[k] * (fr[k] - fc[k]);
                if (d > best) {
                    best = d;
                    v->decided = (int16_t)k;
                }
            }
            v->decided_by = best;
        }
    }
    if (sec->style == ARR_SATB)                      /* a voice staying on its pitch is tied, not struck again */
        for (k = 0; k < sec->n; k++) {
            int last = ARR_REST;
            uint32_t end = 0;
            if ((int)k == li)
                continue;
            for (i = 0; i < m; i++) {
                int p = out->note[i].pitch[k];
                if (p == ARR_REST)
                    continue;
                if (p == last && end == out->note[i].start)
                    out->note[i].tied |= (uint8_t)(1u << k);
                last = p;
                end = out->note[i].start + out->note[i].dur;
            }
        }
    return ARR_OK;
}

float arr_path_cost(const arr_scratch *s, const arr_section *sec, const float w[ARR_NFEAT], const uint8_t *path,
                    unsigned n)
{
    tctx tc;
    tfeat t;
    float cost = 0.0f;
    unsigned i;
    tc.sec = sec;
    tc.li = lead_index(sec);
    tc.style = sec->style;
    tc.s = s;
    for (i = 0; i < n; i++) {
        const arr_cand *c = &s->cand[i][path[i]];
        if (i > 0) {
            trans(&tc, (int)i, &s->cand[i - 1][path[i - 1]], c, &t);
            cost += tf_cost(w, &t);
        }
        cost += node_cost(w, c, s->bucket[i]);
    }
    return cost;
}

/* ───────────────────────── preference.ts ───────────────────────── */

static uint32_t mulberry32(uint32_t *a)                         /* rng(): the suite's mulberry32 */
{
    uint32_t t;
    *a += 0x6D2B79F5u;
    t = *a;
    t = (t ^ (t >> 15)) * (t | 1u);
    t ^= t + (t ^ (t >> 7)) * (t | 61u);
    return t ^ (t >> 14);
}
static float rand01(uint32_t *a) { return (float)(mulberry32(a) >> 8) * (1.0f / 16777216.0f); }

/* jitter: each weight times e^(0.6 z), z a normal deviate (Box-Muller); a zero weight gets 0.3 z */
static void jitter(const float *w, float *out, uint32_t *rs)
{
    unsigned k;
    for (k = 0; k < ARR_NFEAT; k++) {
        float u1 = rand01(rs), u2 = rand01(rs);
        float z = a_sqrt(-2.0f * a_log(1.0f - u1)) * a_cos(6.28318531f * u2);
        out[k] = w[k] * a_exp(0.6f * z) + (w[k] == 0.0f ? 0.3f * z : 0.0f);
    }
}

unsigned arr_versions(const arr_note *melody, unsigned n, const arr_frame *frames, unsigned nframes,
                      const arr_options *opt_in, unsigned count, uint32_t seed, arr_scratch *s, arr_result *out,
                      uint8_t *lean)
{
    static const arr_options DEFAULTS = { 0, 0, 0, 0, 0, 0, 0 };
    arr_options o = opt_in ? *opt_in : DEFAULTS;
    float base[ARR_NFEAT], w[ARR_NFEAT];
    uint8_t used[ARR_NTECH], leanable[ARR_NTECH];
    unsigned nl = 0, have = 1, tries, t;
    uint32_t rs = seed;
    if (count < 1)
        count = 1;
    if (o.weights)
        mvane_copy(base, o.weights, sizeof base);
    else
        arr_default_weights(base);
    o.weights = base;
    if (arr_arrange(melody, n, frames, nframes, &o, s, &out[0]) != ARR_OK)
        return 0;
    if (lean)
        lean[0] = ARR_NTECH;
    mvane_copy(used, s->used, sizeof used);
    for (t = 0; t < ARR_NTECH; t++)                  /* lean only toward techniques this line can use */
        if (used[t] && !(t >= ARR_T_APP_CHROMATIC && t <= ARR_T_APP_DIMINISHED) && t != ARR_T_UNISON &&
            t != ARR_T_BB_PASSING)
            leanable[nl++] = (uint8_t)t;
    for (tries = 0; have < count && tries < 24; tries++) {
        unsigned b, v, ok = 1, tech = ARR_NTECH, pick;
        jitter(base, w, &rs);
        pick = (unsigned)(rand01(&rs) * (float)nl);        /* drawn even when nothing can be leaned on, as the suite */
        if (nl) {
            tech = leanable[pick];
            for (b = 0; b < 3; b++)
                w[ARR_F_TECH + 3 * tech + b] -= 1.5f;
        }
        o.weights = w;
        if (arr_arrange(melody, n, frames, nframes, &o, s, &out[have]) != ARR_OK)
            break;
        for (v = 0; v < have && ok; v++) {           /* at least a fifth of the notes differ from each earlier one */
            unsigned diff = 0, i, need = (out[v].n + 4u) / 5u;
            for (i = 0; i < out[v].n; i++)
                diff += !same_pitches(out[v].note[i].pitch, out[have].note[i].pitch, ARR_MAX_PARTS);
            ok = diff >= (need ? need : 1u);
        }
        if (ok) {
            if (lean)
                lean[have] = (uint8_t)tech;
            have++;
        }
    }
    return have;
}

/* recordChoice: P(chosen over r) = sigma(cost(r) - cost(chosen)); each feature moves by rate (1 - P) times its
 * difference scaled to [-1, 1], kept within [-2, 20] */
void arr_learn(float w[ARR_NFEAT], const float *chosen, const float *const *rejected, unsigned nrejected, float rate)
{
    unsigned r, k;
    for (r = 0; r < nrejected; r++) {
        float x = arr_cost(w, rejected[r]) - arr_cost(w, chosen);
        float g = 1.0f - 1.0f / (1.0f + a_exp(-x));
        for (k = 0; k < ARR_NFEAT; k++) {
            float a = rejected[r][k], b = chosen[k], d, den, v;
            if (a == b)
                continue;
            den = fabs_(a) + fabs_(b);
            d = (a - b) / (den > 1.0f ? den : 1.0f);
            v = w[k] + rate * g * d;
            w[k] = v < -2.0f ? -2.0f : v > 20.0f ? 20.0f : v;
        }
    }
}
