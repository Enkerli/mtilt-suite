/* SPDX-License-Identifier: CC0-1.0 */
/* Swoop's board layout in C, for the firmwares (the Cardenza's in C++, the FM-1's in C): the same rules as
 * packages/swoop/src/index.js (layout, focusLane, toggleLane, moveLane, swapLanes, showAll, rowsFor, stopsFor, packLayout),
 * so the page, the plugin and the devices keep one model. The Cardenza's firmware builds it from here; mvane yard's
 * swoop/tools/make-charts.mjs copies it for the FM-1. Edit it here.
 *
 * A layout is which ribbons show and in what order. Lanes: 0 guides, 1 penta, 2 tensions, 3 next (the page's four
 * ribbons). The default is the board as built: all four, in that order. */
#ifndef SWOOP_LAYOUT_H
#define SWOOP_LAYOUT_H
#include <stdint.h>

#define SW_LAYOUT_LANES 4
/* A one-lane device's stops (stopsFor), numbered as the firmwares' charts number their rows: guides, chord, penta,
 * tensions, next. */
enum { SW_STOP_GUIDES = 0, SW_STOP_CHORD = 1, SW_STOP_PENTA = 2, SW_STOP_TENSIONS = 3, SW_STOP_NEXT = 4 };

typedef struct {
    uint8_t order[SW_LAYOUT_LANES];   /* every lane once, first shown leftmost (or on the top row) */
    uint8_t hidden;                   /* bit k: lane k hidden; never all four */
} sw_layout_t;

static inline void sw_layout_default(sw_layout_t *l)
{
    int i;
    for (i = 0; i < SW_LAYOUT_LANES; i++) l->order[i] = (uint8_t)i;
    l->hidden = 0;
}

/** Made whole: every lane once (duplicates and strays dropped, missing ones appended), never all hidden. */
static inline void sw_layout_fix(sw_layout_t *l)
{
    uint8_t seen = 0, out[SW_LAYOUT_LANES];
    int i, n = 0;
    for (i = 0; i < SW_LAYOUT_LANES; i++) {
        int k = l->order[i];
        if (k < SW_LAYOUT_LANES && !(seen >> k & 1u)) { seen |= (uint8_t)(1u << k); out[n++] = (uint8_t)k; }
    }
    for (i = 0; i < SW_LAYOUT_LANES; i++) if (!(seen >> i & 1u)) out[n++] = (uint8_t)i;
    for (i = 0; i < SW_LAYOUT_LANES; i++) l->order[i] = out[i];
    l->hidden &= 0x0Fu;
    if (l->hidden == 0x0Fu) l->hidden = 0;
}

/** The lanes that show, in order; returns how many. */
static inline int sw_layout_shown(const sw_layout_t *l, int *lanes)
{
    int i, n = 0;
    for (i = 0; i < SW_LAYOUT_LANES; i++) if (!(l->hidden >> l->order[i] & 1u)) lanes[n++] = l->order[i];
    return n;
}

/** Only this lane shows; asked again of the lane already alone, every lane shows again. The order stays. */
static inline void sw_layout_focus(sw_layout_t *l, int lane)
{
    uint8_t only = (uint8_t)(0x0Fu & ~(1u << lane));
    l->hidden = l->hidden == only ? 0u : only;
}

/** Show or hide a lane (the last one shown stays). */
static inline void sw_layout_toggle(sw_layout_t *l, int lane)
{
    uint8_t h = (uint8_t)(l->hidden ^ (1u << lane));
    if (h != 0x0Fu) l->hidden = h;
}

/** Two lanes trade places in the order. */
static inline void sw_layout_swap(sw_layout_t *l, int a, int b)
{
    int i, ia = -1, ib = -1;
    uint8_t t;
    for (i = 0; i < SW_LAYOUT_LANES; i++) { if (l->order[i] == a) ia = i; if (l->order[i] == b) ib = i; }
    if (ia < 0 || ib < 0) return;
    t = l->order[ia]; l->order[ia] = l->order[ib]; l->order[ib] = t;
}

/** Move a lane `by` places among the shown ones (-1: earlier), past hidden ones, as far as the ends (moveLane's). */
static inline void sw_layout_move(sw_layout_t *l, int lane, int by)
{
    int shown[SW_LAYOUT_LANES], n = sw_layout_shown(l, shown), i, at = -1, to;
    for (i = 0; i < n; i++) if (shown[i] == lane) at = i;
    to = at + by;
    if (at < 0 || to < 0 || to >= n) return;
    sw_layout_swap(l, lane, shown[to]);
}

static inline void sw_layout_show_all(sw_layout_t *l) { l->hidden = 0; }

/** A device's rows: row i shows order[i], -1 (silent, dark) when that lane is hidden, so a focused row stays under
 *  the hand that chose it. Only when none of the first `count` lanes shows do the shown lanes take the rows from the
 *  top. */
static inline void sw_layout_rows(const sw_layout_t *l, int count, int *rows)
{
    int i, any = 0, shown[SW_LAYOUT_LANES], n;
    for (i = 0; i < count; i++) {
        rows[i] = i < SW_LAYOUT_LANES && !(l->hidden >> l->order[i] & 1u) ? l->order[i] : -1;
        any |= rows[i] >= 0;
    }
    if (any) return;
    n = sw_layout_shown(l, shown);
    for (i = 0; i < count; i++) rows[i] = i < n ? shown[i] : -1;
}

/** The stops a one-lane device steps through: the shown lanes in order, guides giving two (guides, then every chord
 *  tone). Returns how many (at most 5). */
static inline int sw_layout_stops(const sw_layout_t *l, int *stops)
{
    static const int kStop[SW_LAYOUT_LANES] = {SW_STOP_GUIDES, SW_STOP_PENTA, SW_STOP_TENSIONS, SW_STOP_NEXT};
    int lanes[SW_LAYOUT_LANES], n = sw_layout_shown(l, lanes), i, m = 0;
    for (i = 0; i < n; i++) {
        stops[m++] = kStop[lanes[i]];
        if (lanes[i] == 0) stops[m++] = SW_STOP_CHORD;
    }
    return m;
}

/** The order as four 2-bit fields, first lane lowest (packLayout's). */
static inline uint8_t sw_layout_pack_order(const sw_layout_t *l)
{
    return (uint8_t)(l->order[0] | l->order[1] << 2 | l->order[2] << 4 | l->order[3] << 6);
}
static inline void sw_layout_unpack(sw_layout_t *l, uint8_t order, uint8_t hidden)
{
    int i;
    for (i = 0; i < SW_LAYOUT_LANES; i++) l->order[i] = (uint8_t)(order >> (2 * i) & 3u);
    l->hidden = hidden;
    sw_layout_fix(l);
}

#endif
