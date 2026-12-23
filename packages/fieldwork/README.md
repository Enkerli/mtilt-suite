# Fieldwork (`@enkerli/fieldwork`)

Gathers material for the suite's open model (public domain and CC0 only, with provenance) and private model (takes, ratings, plugin sound), and learns playable, explainable sound studies with their articulations from audio. The full guide is [docs/FIELDWORK.md](../../docs/FIELDWORK.md); the page is [apps/fieldwork](../../apps/fieldwork/).

```sh
node packages/fieldwork/src/cli.js            # the commands
node packages/fieldwork/src/cli.js probe clair
node packages/fieldwork/src/cli.js learn "air choir"
```

Plain JavaScript modules: everything in `src/index.js` runs in a browser and in Node; `src/node.js` adds folders, takes, the library and Commons. CC0.
