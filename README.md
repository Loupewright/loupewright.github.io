# loupewright.github.io
Loupewright site: hub, app-ads.txt, the Wobblocks support, privacy and terms pages, the Paw Blitz support and privacy pages, and the Telltale support and privacy pages (English and Dutch, built from the app's own texts).

`ghostwriter/` holds The Ghostwriter Files pages (served at /ghostwriter/). Do not edit them here: they are generated in the game repository (rstu746/Claude-Games, `docs/legal` → `scripts/build_site.py` → `docs/site`) and copied here by a pull request from its "Publish website" workflow. `.github/workflows/ghostwriter-live-check.yml` checks every day that the live pages match this folder and that their links work.

## Design
Every app has its own look. `style.css` is the shared base; each app adds `theme.css` (Wobblocks, Paw Blitz, Telltale), and `studio.css` is for the front page and the 404 page. Fonts are in `assets/fonts` (all SIL Open Font License) and pictures in each app's `img/`: real screenshots and artwork from the apps, no outside requests.

- `wobblocks/tower.js` is the small tower on the Wobblocks page. It is not the game.
- `ghostwriter/` has its own copy of the base in its `style.css`, because it is generated in the game repository.
- Telltale's support and privacy texts come from the app: `tool/store/build_loupewright_pages.py` in the app repository replaces only the heading and the text of those pages.
- `img/share.jpg` is the picture shown when a page's link is shared.
