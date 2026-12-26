# loupewright.github.io
Loupewright site: hub, app-ads.txt, the Wobblocks support, privacy and terms pages, the Avalanimals support and privacy pages, and the Telltale support and privacy pages (English and Dutch, built from the app's own texts).

`ghostwriter/` holds The Ghostwriter Files pages (served at /ghostwriter/). Do not edit them here: they are generated in the game repository (rstu746/Claude-Games, `docs/legal` → `scripts/build_site.py` → `docs/site`) and copied here by a pull request from its "Publish website" workflow. `.github/workflows/ghostwriter-live-check.yml` checks every day that the live pages match this folder and that their links work.
