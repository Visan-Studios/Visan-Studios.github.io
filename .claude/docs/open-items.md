# Open items for the site

Things waiting on the owner or on the game. Remove a line when it is done.

## Waiting on the owner
- Ask a Ukrainian lawyer: may the taxpayer number and a residence address be left off the site; does the language law require a Ukrainian site for a free game; read the terms' flagged sentences (`terms-legal-review.md` in the session notes).
- Confirm how long emails from players are kept (placeholder in the draft: two years after the last message).
- Soundtrack: the game's music is stock today. If Alex writes the soundtrack himself, add a line about it to "Who made it" on the home page.
- New plane art: the current plane picture has no known licence. When it is replaced, retake the screenshots on the page.
- App icon and trailer, for the page and the share image.
- Domain and mailbox decision (see `launch-legal-checklist.md` in the session notes).

## Waiting on the game
- In-game terms screen (decided 2026-12-25, build before launch): one screen that links to the terms before first play and shows again when they change. The published terms use interim wording until it ships; switch to the final wording then. The game can only ask again from a build that carries a higher terms version, so a changed version is announced on the terms page 30 days ahead and the game asks at the first start of a build released on or after the apply date; do not promise an earlier in-game notice. Planned button label: "Agree" (uk «Погоджуюся»), to be confirmed by the game session.
- Prize wheel: the owner commits that currency bought with real money will never pay for wheel spins; the terms say so. Declare the wheel in Play's content rating questionnaire.
- Android backup stays on; the privacy policy now says saves may be in the phone's own backup.
- Store link: replace "Coming soon to Google Play" with the real link once the listing is live.
- Level count on the page ("50 so far") must match `Assets/Resources/Levels/` in the game project when it changes.

## Site
- Privacy policy gaps against EU rules; wording changes only on the owner's word.
- Terms of service: draft at `.claude/docs/ui/directions/terms-draft.html` (git-ignored). Decided by the owner on 2026-12-25: file name `terms.html` at the root (becomes a fixed URL once Play has it); linked from the site footer and the Play listing, and from the game's Settings (game-side change); a phone number and postal address will be shown (the owner gave them in chat; add them when the page is published, and close the privacy policy's missing-address gap at the same time). Governing law is undecided: a legal-style review is in `terms-legal-review.md` in the session notes. Not to be published before the owner has read the final text.
- Not yet checked: Safari, Firefox, a real phone, a screen reader.
