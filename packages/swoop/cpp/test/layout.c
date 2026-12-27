/* SPDX-License-Identifier: CC0-1.0 */
/* swoop_layout.h run from the command line, for layout.test.js: each argument is an operation (focus:K, toggle:K,
 * swap:A:B, move:K:BY, all, unpack:ORDER:HIDDEN), and after each one a line says the layout, its device rows (three) and its
 * stops: "order hidden | rows | stops | packed". */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../swoop_layout.h"

int main(int argc, char **argv)
{
    sw_layout_t l;
    int i, j, rows[3], stops[5], n;
    sw_layout_default(&l);
    for (i = 1; i < argc; i++) {
        const char *a = argv[i];
        if (!strncmp(a, "focus:", 6)) sw_layout_focus(&l, atoi(a + 6));
        else if (!strncmp(a, "toggle:", 7)) sw_layout_toggle(&l, atoi(a + 7));
        else if (!strncmp(a, "swap:", 5)) sw_layout_swap(&l, atoi(a + 5), atoi(strchr(a + 5, ':') + 1));
        else if (!strncmp(a, "move:", 5)) sw_layout_move(&l, atoi(a + 5), atoi(strchr(a + 5, ':') + 1));
        else if (!strcmp(a, "all")) sw_layout_show_all(&l);
        else if (!strncmp(a, "unpack:", 7)) sw_layout_unpack(&l, (uint8_t)atoi(a + 7), (uint8_t)atoi(strchr(a + 7, ':') + 1));
        for (j = 0; j < 4; j++) printf("%d", l.order[j]);
        printf(" %d |", l.hidden);
        sw_layout_rows(&l, 3, rows);
        for (j = 0; j < 3; j++) printf(" %d", rows[j]);
        printf(" |");
        n = sw_layout_stops(&l, stops);
        for (j = 0; j < n; j++) printf(" %d", stops[j]);
        printf(" | %d\n", sw_layout_pack_order(&l));
    }
    return 0;
}
