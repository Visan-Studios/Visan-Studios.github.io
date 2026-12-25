# Open items for the site

Things waiting on the owner or on the game. Remove a line when it is done.

## Waiting on the owner
- Ask a Ukrainian lawyer: may the taxpayer number and a residence address be left off the site; does the language law require a Ukrainian site for a free game; read the terms' flagged sentences (`terms-legal-review.md` in the session notes).
- Confirm how long emails from players are kept (placeholder in the draft: two years after the last message).
- Soundtrack: the game's music is stock today. If Alex writes the soundtrack himself, add a line about it to "Who made it" on the home page.
- New plane art: the current plane picture has no known licence. When it is replaced, retake the screenshots on the page.
- App icon and trailer, for the page and the share image.
- Domain and mailbox decision (see `launch-legal-checklist.md` in the session notes).

## Found in the consoles on 2026-12-25 (read only, nothing changed there)
- Play Console: Aviato: Landings is "Removed by Google" since 6 May 2026 for the Device and Network Abuse policy (warnings from 17 Oct 2025; the Unity security flaw fits these dates), and updates are also rejected for the 16 KB page-size rule (applied 1 Nov 2025). Three changes are saved but not sent for review. A fixed build has to be uploaded and sent.
- Play Console: target age is "18 and over" (set 23 Nov 2024); the owner chose 18 and over on 2026-12-25, and the privacy policy and terms now say so in both languages. No age question in the game.
- Play Console: the trader declaration is still to do (February 2027); the account is a personal one.
- AdMob: the account shows "inactive for more than 5 months"; accounts with no ad impressions for 6 months are deactivated automatically.
- AdMob: the US-states message "Aviato US state regulations" is published for the app, so the policy's "Privacy options" sentence is firm again.
- Search Console: sitemap still "Couldn't fetch" on the day it was submitted; re-check. Indexing requested for all six pages.

## Waiting on the game
- In-game terms screen (decided 2026-12-25, build before launch): one screen that links to the terms before first play and shows again when they change. The published terms use interim wording until it ships; switch to the final wording then. The game can only ask again from a build that carries a higher terms version, so a changed version is announced on the terms page 30 days ahead and the game asks at the first start of a build released on or after the apply date; do not promise an earlier in-game notice. Confirmed by the owner in the game session on 2026-12-25 and built on branch feat/terms-screen, not yet shipped: button "Agree" (uk «Погоджуюся»), window title "Before you play" (uk «Перед грою»), first-time sentence "By tapping Agree, you agree to the terms of service.", link label "Terms of service" (uk «Умови користування»). The window opens before first play and once for existing saves, and again at the first start of a build with a higher terms version; Ukrainian opens the /uk/ pages. Switch the terms' opening and change sections only when the game session says the build has shipped.
- Prize wheel: the owner commits that currency bought with real money will never pay for wheel spins; the terms say so. Declare the wheel in Play's content rating questionnaire.
- Android backup stays on; the privacy policy now says saves may be in the phone's own backup.
- Store link: replace "Coming soon to Google Play" with the real link once the listing is live.
- Level count on the page ("50 so far") must match `Assets/Resources/Levels/` in the game project when it changes.

## Site
- Privacy policy gaps against EU rules; wording changes only on the owner's word.
- Terms of service: draft at `.claude/docs/ui/directions/terms-draft.html` (git-ignored). Decided by the owner on 2026-12-25: file name `terms.html` at the root (becomes a fixed URL once Play has it); linked from the site footer and the Play listing, and from the game's Settings (game-side change); a phone number and postal address will be shown (the owner gave them in chat; add them when the page is published, and close the privacy policy's missing-address gap at the same time). Governing law is undecided: a legal-style review is in `terms-legal-review.md` in the session notes. Not to be published before the owner has read the final text.
- Not yet checked: Safari, Firefox, a real phone, a screen reader.

## Discoverability (research running: `discoverability-plan.md` in the session notes)
- Owner's test, 2026-12-25: asked ChatGPT for a mobile 2D casual or puzzle game about planes or landing them, playable offline. It ran no web search and answered from memory with Planes Control, AIRSPACE, Landing Lights and Flight Control. Its self-reported search plan (may be invented) named Google Play, the App Store, developer websites and Reddit as sources, and queries such as "color matching airplane landing puzzle games" and "air traffic control puzzle games offline". It weighted relevance to the gameplay first, offline support second.
- What follows: a new game is in no model's memory, so the store listing, the site and real third-party mentions have to carry it. The home page says "planes", "landing", "physics puzzle", "offline" and "colour", never "airplane", "aircraft" or "air traffic", and spells "colour" the British way.
- Open with the owner: how far to lean on "air traffic" wording. The owner's view: technically the game is one. The controller's view: it is a sling-and-land puzzle, not a path-drawing or collision-avoidance game, so use the words where they are true and say how it differs.

