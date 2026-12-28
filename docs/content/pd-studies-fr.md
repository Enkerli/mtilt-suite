# Sept petits patchs

*[Read this page in English](doc.html?p=pd-studies).*

Sept patchs Pd, une idée chacun, qui s’ouvrent dans [plugdata](https://plugdata.org/) sur iPad, sur Mac ou sous
Linux, ou dans Pd vanilla. Chaque fichier se suffit à lui-même : aucun lien avec la suite, aucun échantillon, aucun
réseau. Verrouillez le canevas pour jouer, déverrouillez-le pour modifier une boîte, et enregistrez une copie de ce
qui vous plaît.

Ils suivent un parcours, de ce qui fait un timbre jusqu’à une petite formation qui joue ensemble. Chaque patch
propose un seul changement et indique ce qui reste fixe, pour que vous entendiez exactement l’effet de ce
changement.

## Le parcours

1. **[01 · Famille](pd-studies/01-family.pd)** (audio, DSP activé). Cliquez sur une hauteur, puis passez de A à B
   pendant qu’elle sonne. Seul l’équilibre de huit harmoniques change; la hauteur, l’enveloppe et les oscillateurs
   restent les mêmes. Cet équilibre, c’est ce que [Ménagerie](apps/menagerie/) et [Fieldwork](apps/fieldwork/)
   apprennent d’un son.
2. **[02 · Deux voix](pd-studies/02-two-voices.pd)** (audio). Activez-le, puis passez de liées à indépendantes. Deux
   sons qui bougent ensemble peuvent s’entendre comme un seul; un second vibrato indique à l’oreille qu’il y en a
   deux. C’est l’ambiguïté que [Trace](apps/trace/) affronte avec un quatuor.
3. **[03 · Destination](pd-studies/03-destination.pd)** (MIDI 1 à 3). Changez de parcours avant d’avancer. Les règles
   pour la tierce et pour la note d’approche restent fixes; seul change l’endroit où va la ligne. Appuyez sur STEP
   au plus une fois toutes les 1,2 seconde, ou utilisez AUTO.
4. **[04 · Pocket](pd-studies/04-pocket.pd)** (MIDI 10). Retardez un seul élément, par exemple la caisse claire de
   25 ms, puis faites de même avec le charleston. Le motif et les vélocités restent fixes : c’est le placement, la
   part d’un groove que GloriArp retient d’une prise.
5. **[05 · Mélodie](pd-studies/05-melody.pd)** (MIDI 4). Reprenez la même graine et changez de rangée. Les rangées A
   et C puisent dans la même collection (PCO), A et B dans des collections différentes. Une hauteur écrite deux fois
   a plus de chances de sortir.
6. **[06 · Suivre](pd-studies/06-follow.pd)** (MIDI 1 à 3). Modifiez les quatre billets d’accord suivant dans une
   rangée. La disposition de chaque accord reste fixe; seul change ce qui suit, comme dans
   [ProgGenie](apps/proggenie/).
7. **[07 · Ensemble](pd-studies/07-together.pd)** (MIDI 1 à 5 et 10). La formation : basse, deux notes guides, une
   voix principale, la note d’approche de la basse et une batterie. Horloge arrêtée, cliquez sur RESET (0), SEED
   (73), puis AUTO (1). Remplacez la boîte moins un, à droite, par une boîte plus un, réinitialisez et reprenez la
   graine : la note d’approche rejoint maintenant le même accord par l’autre côté.

Pour 07, dirigez les canaux 1 et 5 vers une basse, 2 et 3 vers un son de clavier, 4 vers une voix principale et 10
vers une batterie General MIDI (dans AUM sur iPad, par exemple). Un seul instrument sur tous les canaux montre aussi
la logique, mais la batterie joue alors des hauteurs.

## Votre propre son dans le patch 01

`family.py` transforme une note tenue en un patch comme 01. Exportez une note de Ménagerie, ou enregistrez-en une,
en WAV PCM entier non compressé, sans réverbération, chorus ni vibrato, avec une fondamentale connue. Ensuite, sur
un ordinateur avec Python 3, pour une note de 220 Hz d’au moins 520 ms :

```
python3 family.py note.wav 220 my-family.pd --a 40 --b 420 --window 100
```

Chaque profil est l’équilibre des huit premières harmoniques dans une fenêtre qui commence à la milliseconde
indiquée. Déplacez seulement le nouveau fichier `.pd` vers l’iPad. Le matériel de sources privées reste sur votre
ordinateur; le script ne garde aucun son. [Télécharger family.py](pd-studies/family.py).

## Ce qu’ils sont, et ce qu’ils ne sont pas

Les patchs utilisent des notes MIDI ordinaires, à hauteurs entières. Ils ne mettent en œuvre ni MPE, ni accord
continu, ni séparation des voix, ni les modèles complets de la suite : chacun isole une seule idée. Leurs connexions
et leurs noms de messages ont été vérifiés, et l’acheminement MIDI de la formation a été simulé, mais ils n’ont pas
encore été joués dans Pd ou plugdata. Essayez-les d’abord à faible volume.

Les sept patchs et `family.py` sont versés au domaine public selon
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr). Les applications hôtes et les enregistrements
sources conservent leurs propres conditions.

Dans le même esprit : [Écrire un rôle](apps/write-a-role/) (en anglais) présente n’importe quel rôle de Consort
sous forme de code Pd, Sonic Pi, MNodes ou Noemi.
