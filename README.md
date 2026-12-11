# The Long Shot

A strategy game about building a third party in the United States. Today it plays one campaign: a
third-party run for president in 2028. The code is organised so later updates can add more elections
(2030 midterms, 2032 and beyond), down-ballot races and party management between elections.

- **Play:** open `index.html` in a browser (it is the published artifact).
- **Build:** `node build.js` stitches `src/` into `index.html`.
- **Test:** `node tests/run.js` (about 5 minutes; `--quick` skips the balance simulation).
- **How the code fits together:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **How to add the planned features:** [ROADMAP.md](ROADMAP.md)
- **Research behind the data:** `docs/research/`
- **The single-election version, frozen:** `archive/v1-2028-campaign/` (also published as its own artifact).
