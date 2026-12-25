# Visan Studios website

The public site of Visan Studios, a solo developer (a Ukrainian individual entrepreneur) whose mobile game is Aviato: Landings. Served at https://visan-studios.github.io.

## How it is built and deployed

- Plain static files, no build step, no package manager. What is in the repo root is what is served.
- GitHub Pages serves the `main` branch root. A push to `main` is a deploy; there is no staging.
- No server-side code runs. Do not add anything that needs one (the owner may move to Railway later; nothing should assume it).
- `index.html` is the home page, `privacy_policy.html` the game's privacy policy. Everything else lives under `assets/`.

## URLs that must never move or change meaning

These are registered with Google Play and AdMob. Keep the paths, keep them returning 200, keep them at the repo root.

- `/privacy_policy.html` — restyling is fine; its wording changes only when the owner asks.
- `/app-ads.txt` and `/ads.txt` — AdMob publisher verification. Do not edit, reformat or add a trailing anything.
- `/terms.html` — terms of service, for the Play listing and the game's Settings. `/uk/terms.html` is its Ukrainian version; change both together, and only on the owner's word.
- `/google57920af4744ee694.html` — Google Search Console ownership check. Never remove it.

After any change, confirm they all still load (see Checking a change).

## Git

- Never commit or push to `main` without the owner's explicit word in that conversation. Never force-push, amend or rewrite history.
- The `origin` remote is HTTPS and has no credentials on this machine. Push with:
  `git push git@github-personal:Visan-Studios/Visan-Studios.github.io.git HEAD:main`
- Conventional commits, subject under 72 characters, body says why. No AI attribution trailers of any kind.
- No large binaries. Compress images before adding them; ask before adding anything over about 300 KB.
- Never delete files without the owner confirming the list.

## Working rules

- Be terse. No flattery. If an idea is bad, say so and why.
- Read before writing; follow what the repo already does. Minimal diffs, no drive-by cleanup.
- Verify before claiming something works. Say what was not checked.
- No documentation files unless asked.
- The game project (`../aviato-landings`) is a separate repo and out of scope; read its design tokens and screenshots for reference, change nothing there.

## Checking a change

1. Preview locally: the `site` configuration in `.claude/launch.json` (`python3 -m http.server 4173`), then open http://localhost:4173/.
2. Look at every changed page at 375, 768 and 1440 wide. Check keyboard focus order and that the console is clean.
3. Load `/privacy_policy.html`, `/terms.html`, `/uk/terms.html`, `/app-ads.txt` and `/ads.txt` locally; after a push, load them on the live site too.
4. Open every link you touched.
5. Every text change is made in both languages: the page and its twin under `/uk/`.
