"""
Which PDMX scores to keep: music whose composer's work is out of copyright.

PDMX (Long et al., 2024) is scores that MuseScore users marked Public Domain
or CC0. The mark is the uploader's word about their own score, not proof that
the music is out of copyright, so this keeps a score only when its composer is
on the list below, or it says it is traditional.

The rule: the composer died in 1950 or earlier. That is more than 70 years
ago, so the music is out of copyright in Canada, the European Union and most
other places that count from the composer's death. (The United States counts
from publication instead: a work published after 1930 can still be under
copyright there, which matters only if a model trained on these is shared.)

A name is matched on its tokens, accents and punctuation removed. A surname
that other composers also carry (Foster, Joplin, Mahler...) needs a given name
too, so "Scott Joplin" passes and "Janis Joplin" doesn't. Titles on the
blocklist are left out whoever is named: the "Albinoni Adagio" is Remo
Giazotto's (1958).

Years are from standard reference works; the cut at 1950 leaves a margin.
"""
from __future__ import annotations

import re
import unicodedata

CUTOFF = 1950

# surname: (death year, given names that must also appear, or () when the surname alone is enough)
COMPOSERS: dict[str, tuple[int, tuple[str, ...]]] = {
    # Medieval, Renaissance
    "palestrina": (1594, ()), "lassus": (1594, ()), "byrd": (1623, ("william",)), "tallis": (1585, ()),
    "dowland": (1626, ()), "morley": (1602, ("thomas",)), "gibbons": (1625, ("orlando",)),
    "monteverdi": (1643, ()), "josquin": (1521, ()), "praetorius": (1621, ()), "susato": (1570, ()),
    "arbeau": (1595, ()), "attaingnant": (1552, ()), "machaut": (1377, ()), "hildegard": (1179, ()),
    "dufay": (1474, ()), "victoria": (1611, ("tomas", "luis")), "frescobaldi": (1643, ()),
    # Baroque
    "bach": (1788, ()), "handel": (1759, ()), "haendel": (1759, ()), "vivaldi": (1741, ()),
    "telemann": (1767, ()), "purcell": (1695, ()), "corelli": (1713, ()), "scarlatti": (1757, ()),
    "pachelbel": (1706, ()), "albinoni": (1751, ()), "buxtehude": (1707, ()), "couperin": (1733, ()),
    "rameau": (1764, ()), "lully": (1687, ()), "charpentier": (1704, ("marc", "antoine")),
    "tartini": (1770, ()), "pergolesi": (1736, ()), "marcello": (1747, ()), "torelli": (1709, ()),
    "geminiani": (1762, ()), "locatelli": (1764, ()), "biber": (1704, ()), "zelenka": (1745, ()),
    "quantz": (1773, ()), "boismortier": (1755, ()), "hotteterre": (1763, ()), "loeillet": (1730, ()),
    "carolan": (1738, ()), "ocarolan": (1738, ()), "clarke": (1707, ("jeremiah",)), "mouret": (1738, ()),
    "daquin": (1772, ()), "rebel": (1747, ()), "sammartini": (1775, ()), "stolzel": (1749, ()),
    # Classical
    "mozart": (1791, ()), "haydn": (1809, ()), "beethoven": (1827, ()), "gluck": (1787, ()),
    "boccherini": (1805, ()), "clementi": (1832, ()), "salieri": (1825, ()), "cherubini": (1842, ()),
    "dussek": (1812, ()), "hummel": (1837, ()), "kuhlau": (1832, ()), "diabelli": (1858, ()),
    "pleyel": (1831, ()), "stamitz": (1801, ()), "dittersdorf": (1799, ()), "gossec": (1829, ()),
    "devienne": (1803, ()), "danzi": (1826, ()), "krommer": (1831, ()), "reicha": (1836, ()),
    # Romantic
    "schubert": (1828, ()), "schumann": (1896, ()), "mendelssohn": (1847, ()), "chopin": (1849, ()),
    "liszt": (1886, ()), "brahms": (1897, ()), "wagner": (1883, ("richard",)), "verdi": (1901, ()),
    "rossini": (1868, ()), "donizetti": (1848, ()), "bellini": (1835, ("vincenzo",)), "berlioz": (1869, ()),
    "paganini": (1840, ()), "weber": (1826, ("carl", "maria")), "spohr": (1859, ()), "field": (1837, ("john",)),
    "czerny": (1857, ()), "burgmuller": (1874, ()), "heller": (1888, ("stephen",)), "gurlitt": (1901, ("cornelius",)),
    "streabbog": (1886, ()), "duvernoy": (1880, ("jean", "baptiste")), "beyer": (1863, ("ferdinand",)),
    "behr": (1898, ("franz",)), "concone": (1861, ()), "lemoine": (1854, ("henry",)), "kohler": (1886, ("louis",)),
    "tchaikovsky": (1893, ()), "tschaikowsky": (1893, ()), "tchaikovski": (1893, ()), "chaikovsky": (1893, ()),
    "mussorgsky": (1881, ()), "moussorgsky": (1881, ()), "borodin": (1887, ()), "rimskykorsakov": (1908, ()),
    "balakirev": (1910, ()), "cui": (1918, ("cesar",)), "glinka": (1857, ()), "rubinstein": (1894, ("anton",)),
    "arensky": (1906, ()), "lyadov": (1914, ()), "liadov": (1914, ()), "kalinnikov": (1901, ()),
    "glazunov": (1936, ()), "ippolitovivanov": (1935, ()), "scriabin": (1915, ()), "skryabin": (1915, ()),
    "rachmaninoff": (1943, ()), "rachmaninov": (1943, ()), "rakhmaninov": (1943, ()),
    "dvorak": (1904, ()), "smetana": (1884, ()), "fibich": (1900, ()), "janacek": (1928, ()), "suk": (1935, ("josef",)),
    "grieg": (1907, ()), "sinding": (1941, ()), "svendsen": (1911, ()), "nielsen": (1931, ("carl",)), "gade": (1890, ()),
    "bizet": (1875, ()), "gounod": (1893, ()), "offenbach": (1880, ()), "delibes": (1891, ()), "massenet": (1912, ()),
    "saintsaens": (1921, ()), "faure": (1924, ()), "franck": (1890, ("cesar",)), "lalo": (1892, ()),
    "chabrier": (1894, ()), "chausson": (1899, ()), "duparc": (1933, ()), "widor": (1937, ()), "vierne": (1937, ()),
    "dindy": (1931, ()), "dukas": (1935, ()), "roussel": (1937, ()), "satie": (1925, ()), "debussy": (1918, ()),
    "ravel": (1937, ()), "chaminade": (1944, ()), "hahn": (1947, ("reynaldo",)), "waldteufel": (1915, ()),
    "alkan": (1888, ()), "meyerbeer": (1864, ()), "halevy": (1862, ()), "adam": (1856, ("adolphe",)),
    "bruckner": (1896, ()), "mahler": (1911, ("gustav",)), "bruch": (1920, ("max",)), "reger": (1916, ()),
    "wolf": (1903, ("hugo",)), "zemlinsky": (1942, ()), "berg": (1935, ("alban",)), "webern": (1945, ()),
    "strauss": (1949, ()), "lanner": (1843, ()), "suppe": (1895, ()), "lehar": (1948, ()), "ziehrer": (1922, ()),
    "fucik": (1916, ()), "moszkowski": (1925, ()), "paderewski": (1941, ()), "wieniawski": (1880, ()),
    "moniuszko": (1872, ()), "puccini": (1924, ()), "mascagni": (1945, ()), "leoncavallo": (1919, ()),
    "ponchielli": (1886, ()), "boito": (1918, ()), "tosti": (1916, ()), "respighi": (1936, ()), "busoni": (1924, ()),
    "albeniz": (1909, ()), "granados": (1916, ()), "falla": (1946, ()), "tarrega": (1909, ()), "sor": (1839, ("fernando",)),
    "giuliani": (1829, ("mauro",)), "carulli": (1841, ()), "aguado": (1849, ()), "carcassi": (1853, ()),
    "barrios": (1944, ("agustin",)), "sarasate": (1908, ()), "elgar": (1934, ()), "holst": (1934, ("gustav",)),
    "parry": (1918, ("hubert",)), "stanford": (1924, ("charles", "villiers")), "sullivan": (1900, ("arthur",)),
    "coleridgetaylor": (1912, ()), "delius": (1934, ()), "butterworth": (1916, ("george",)), "warlock": (1930, ("peter",)),
    "bartok": (1945, ()), "kodaly": (1967, ("__never__",)), "enescu": (1955, ("__never__",)),
    "gershwin": (1937, ("george",)), "joplin": (1917, ("scott",)), "sousa": (1932, ()), "foster": (1864, ("stephen",)),
    "gottschalk": (1869, ()), "macdowell": (1908, ()), "beach": (1944, ("amy",)), "chadwick": (1931, ()),
    "mason": (1872, ("lowell",)), "bradbury": (1868, ("william",)), "dykes": (1876, ()), "monk": (1889, ("william", "henry")),
    "lamb": (1960, ("__never__",)), "scott": (1938, ("james",)), "ketelbey": (1959, ("__never__",)),
    "sibelius": (1957, ("__never__",)), "prokofiev": (1953, ("__never__",)), "vaughanwilliams": (1958, ("__never__",)),
}

TRADITIONAL = {"traditional", "trad", "anonymous", "anon", "folk", "folksong", "folk song", "traditionnel", "traditionell", "tradicional"}

TITLE_BLOCK = [re.compile(p) for p in (
    r"adagio in g minor",       # Giazotto, 1958
    r"\bp ?d ?q\b",              # P. D. Q. Bach is Peter Schickele
)]

# Surnames written as one token here though they come as two ("Saint-Saëns", "Rimsky-Korsakov", "O'Carolan").
_JOIN = re.compile(r"(?<=[a-z])[-'’ ](?=(saens|korsakov|ivanov|taylor|williams|carolan|indy)\b)")


def normalize(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = s.replace("ß", "ss").replace("ø", "o").replace("æ", "ae")
    s = re.sub(r"\bo['’]\s*carolan", "ocarolan", s)
    s = re.sub(r"\bd['’]\s*indy", "dindy", s)
    s = _JOIN.sub("", s)
    s = re.sub(r"\bvaughan williams\b", "vaughanwilliams", s)
    return re.sub(r"[^a-z0-9 ]+", " ", s)


# Mutopia names composers by a key such as "BachJS" or "BeethovenLv": the surname, then up to three initials.
_MUTOPIA_KEY = re.compile(r"((?:[A-Z][a-z]+)+?)(?:[A-Z][a-z]?){1,3}")


def person_key(label: str) -> str:
    """One key per composer, whatever corpus labelled them, so that a held-out composer is held out everywhere.

    "bach" (PDMX), "BachJS" (Mutopia), "bach, johann sebastian" (Lieder) and "johann sebastian bach (Wikidata)"
    all give "bach". The surname only, so namesakes share a group: the safer side for a held-out test.
    """
    s = (label or "").strip()
    if not s:
        return "traditional"
    if s.lower().startswith("own:"):
        return "own " + normalize(s[4:]).strip()
    s = re.sub(r"\s*\([^)]*\)\s*$", "", s)  # " (Wikidata)"
    if "," in s:
        s = s.split(",")[0]
    elif " " not in s.strip():
        m = _MUTOPIA_KEY.fullmatch(s.strip())
        if m:
            s = m[1]
    words = normalize(s).split()
    return words[-1] if words else "traditional"


def composer_of(*fields: str) -> tuple[str, int] | None:
    """The listed composer one of these fields names, with the death year; None when none fits."""
    for field in fields:
        n = normalize(field)
        if not n.strip():
            continue
        tokens = set(n.split())
        if n.strip() in TRADITIONAL or tokens & {"traditional", "trad", "anonymous", "anon", "traditionnel", "tradicional"}:
            return ("traditional", 0)
        for surname, (died, given) in COMPOSERS.items():
            if surname in tokens and (not given or tokens & set(given)):
                return (surname, died)
    return None


PLACEHOLDERS = {"", "na", "n a", "none", "null", "unknown", "anonymous", "anon", "various", "various artists", "me", "i", "author",
                "composer", "composer arranger", "arranger", "lyricist", "title", "subtitle", "words and music"}


def load_deaths(path) -> dict[str, dict]:
    """The death dates deaths.py looked up (build/scores/deaths.json): {normalized name: {"died": year, ...}}."""
    import json
    from pathlib import Path
    p = Path(path)
    return json.loads(p.read_text()) if p.exists() else {}


def keep(title: str, *fields: str, deaths: dict | None = None) -> tuple[bool, str]:
    """Whether to keep a score, and why, in a few words. `deaths` adds names from deaths.py, after the list."""
    t = normalize(" ".join((title, *fields)))
    for b in TITLE_BLOCK:
        if b.search(t):
            return False, "on the blocklist"
    found = composer_of(*fields) or composer_of(title)
    if not found and deaths:
        for field in fields:
            name = normalize(field).strip()
            # A placeholder ("NA", "unknown") names nobody, even if someone carries it.
            d = deaths.get(name) if name not in PLACEHOLDERS else None
            if not d:
                continue
            if d.get("died") and int(d["died"]) <= CUTOFF:
                return True, f"{name} (Wikidata)"
            # A known musician who died later, or someone under that name with no date (perhaps living).
            return False, f"{name} (Wikidata: after {CUTOFF} or undated)"
    if not found:
        return False, "no listed composer"
    name, died = found
    if died > CUTOFF:
        return False, f"{name} died {died}"
    return True, name
