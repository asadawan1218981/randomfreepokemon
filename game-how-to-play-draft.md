# How to Play — draft for all 4 games (DRAFT, not yet built)

Prepared 2026-11-08 from the user's message of 2026-11-08T16:17:46Z:
when a user clicks any game, show its full instructions first, then "Got it"
and then play. Instructions for every game; write them where missing; SEO-optimised.

## Audit — what exists today (checked in this folder)

| Game | How-to modal today? | Server-rendered how-to / FAQ today? |
|---|---|---|
| Pokémon Wordle (`src/components/games/WordleGame.tsx`, `src/app/games/pokemon-wordle/page.tsx`) | YES — auto-opens on first visit (`rpp-wordle-seen` in localStorage), "? How to play" button re-opens it, "Got it — play!" closes it. 5 steps, accurate. | YES — 9-question FAQ section rendered as real HTML on the page. |
| Pokémon Roulette (`src/components/games/RouletteGame.tsx`) | NO — no modal, no "How to play" button. Game starts straight on Spin. | NO |
| Who's That Pokémon? (`src/components/games/WhosThatGame.tsx`) | NO | NO |
| Smash or Pass (`src/components/games/SmashOrPassGame.tsx`) | NO | NO |

Pattern to copy: Wordle's modal (`role="dialog"`, `aria-modal`, backdrop click
closes, "Got it — play!" button) + its first-visit-only behaviour. The other
three games should reuse one shared modal component so the look, button and
localStorage behaviour match Wordle exactly.

## Behaviour (recommended — needs the user's yes/no on point 1)

1. **First visit per game only, not every click.** The modal auto-opens the
   first time a user opens each game, then "Got it" saves
   `rpp-<game>-seen = "1"` in localStorage and it never blocks them again.
   A "? How to play" button on every game re-opens it any time. Showing it
   on *every* click would annoy returning players — Wordle already works
   this way, and the user can still choose "every time" if they insist.
2. Keys: `rpp-roulette-seen`, `rpp-wordle-seen` (exists), `rpp-wtp-seen`,
   `rpp-smash-pass-seen`.
3. **SEO: a modal alone is not enough.** Modal text lives in client JS, so
   Google does not reliably index it. Each game page also needs the same
   instructions as a server-rendered section below the game (like Wordle's
   FAQ section, or a "How to play" `<section>` + FAQ), with the page's
   `metadata.description` mentioning "how to play". That is what makes the
   copy SEO-optimised, not just the modal.

## ⚠️ Roulette — do NOT copy the user's pasted text verbatim

The pasted "How to Play Pokémon Roulette" text (regions, trainer, gym
leaders, Elite Four, Champion, battles with green/red slices, power 1–5,
items, Revives, Rare Candy, Mega Stones, Battle Tower, Daily Run) describes
the ORIGINAL site's Roulette — a full journey game. **This replica's
Roulette is a different, much simpler game**: a slot-style spinner that
cycles through random Pokémon sprites and lands on one pick
(`RouletteGame.tsx`: fast phase 90ms × 16, slowing 180ms × 6, 320ms × 3,
then lands; spins counter in localStorage; result card with cry; no
betting, no accounts, no prizes). Copying the original text onto it would
tell users about gyms, battles and items that do not exist here.

So the Roulette copy below is written for the game as actually built.
Two choices for the user:
- **A (recommended, small):** add the accurate instructions below to the
  current spinner game.
- **B (big build):** rebuild Roulette as the original's full journey game
  (regions, gyms, battles, power, items, Daily Run) — that is a new game,
  not an instructions job, and needs a separate yes.

## Draft copy — SEO-optimised, accurate to the replica as built

### 1. Pokémon Roulette — How to Play

Title (modal + section heading): **How to Play Pokémon Roulette**
Intro: Spin the wheel and let fate pick your Pokémon. Pokémon Roulette is a
free random Pokémon spinner — no sign-up, no betting, no prizes, just fun.

Steps:
1. Tap **Spin!** and watch the wheel race through random Pokémon sprites.
2. The wheel slows down in stages, then lands on one lucky Pokémon from
   all 1,025 default-form Pokémon (Generations 1–9).
3. Your pick appears below with its Pokédex card — tap Play Cry to hear it,
   or open its full Pokédex page for stats, types and evolutions.
4. Tap **Spin again** for a new random pick, as many times as you like.
   Every spin is completely random — no Pokémon is more likely than another.
5. Your spin count is saved in your browser, on your device only. Nothing
   is sent to a server and no account is needed.

FAQ (server-rendered, for SEO):
- **What is Pokémon Roulette?** — A free random Pokémon spinner. Press
  Spin and the wheel cycles through Pokémon sprites before landing on one
  random pick from 1,025 Pokémon.
- **Is Pokémon Roulette free?** — Yes, completely free — no sign-up, no
  ads, no betting and no prizes.
- **Can I pick which Pokémon the wheel lands on?** — No. Every spin is
  random; the wheel chooses for you.
- **Is there a Daily Run or gym battles in Pokémon Roulette?** — Not in
  this version. This Roulette is a quick random spinner; there are no gym
  leaders, battles or items.

### 2. Pokémon Wordle — How to Play (already exists; keep, plus this FAQ top-up)

Keep the existing modal exactly as it is (5 steps, "Got it — play!").
It is already accurate: 6 guesses; Type ✓ = shared type; Generation /
Height / Weight / Base Stat Total ✓ = equal, ↑ = answer higher,
↓ = answer lower; Daily Challenge = one Pokémon per day for everyone;
Free Play = unlimited random; Give Up unlocks after 3 guesses; challenge
link shares the daily puzzle. The 9-question FAQ on the page already
covers it for SEO — no new copy needed, only check the modal's "how to
play" heading keeps its existing text.

### 3. Who's That Pokémon? — How to Play

Title: **How to Play Who's That Pokémon?**
Intro: A mystery Pokémon hides in silhouette — can you name it? Who's That
Pokémon? is a free silhouette guessing game with four choices per round.

Steps:
1. Look at the black silhouette in the middle of the screen.
2. Pick the Pokémon's name from the four choices. All four choices come
   from the same generation as the mystery Pokémon, so generation knowledge
   helps.
3. Get it right and your score and streak go up. Get it wrong and your
   streak resets to zero — but your best streak is saved in your browser.
4. Tap **Next round →** for a new silhouette, or **View in Pokédex** to see
   the answer's full stats, types and evolutions.
5. Play as many rounds as you like — it's free, with no sign-up and no
   downloads. Everything runs in your browser.

FAQ (server-rendered, for SEO):
- **What is Who's That Pokémon?** — A free guessing game. A Pokémon's
  silhouette appears and you pick its name from four choices.
- **How do I win?** — There is no final win — build the longest correct
  streak you can. Your best streak is saved in your browser.
- **Are the four choices random?** — They are drawn from the same
  generation as the answer, so the round stays fair and guessable.
- **Is Who's That Pokémon? free?** — Yes — free, no sign-up, no ads.

### 4. Smash or Pass — How to Play

Title: **How to Play Smash or Pass**
Intro: A random Pokémon appears — smash or pass? Smash or Pass is a free,
light-hearted Pokémon popularity vote with leaderboards.

Steps:
1. A random Pokémon appears with its type, category, height and weight.
2. Tap **💥 Smash** if you like it, or **👋 Pass** if you don't. Tap
   **Skip →** to move on without voting.
3. After you vote, see how that Pokémon is doing: the smash/pass
   percentage bar and vote count (votes are counted on your device only).
4. Tap **Next Pokémon →** for a new random Pokémon, or **View in Pokédex**
   for its full page.
5. Check the leaderboards below the game: the top 5 **Most smashed** and
   top 5 **Most passed** Pokémon, built from your own votes. Votes are
   stored only in your browser — nothing is sent anywhere.

FAQ (server-rendered, for SEO):
- **What is Smash or Pass?** — A free Pokémon voting game. A random
  Pokémon appears and you vote smash or pass, then see its percentage.
- **Are Smash or Pass votes public?** — No. Votes are stored only in your
  own browser, and the leaderboards show only your own votes.
- **Is Smash or Pass free?** — Yes — free, no sign-up, no ads, no downloads.
- **Can I change my vote?** — No — one vote per Pokémon per round. Tap
  Next Pokémon to vote on another one.

## Implementation checklist (for the builder)

- [ ] New shared component, e.g. `src/components/games/HowToPlayModal.tsx`
  (dialog, backdrop click closes, Esc closes, "Got it — play!" button,
  dark-mode styles matching Wordle's modal).
- [ ] Per-game content file, e.g. `src/components/games/how-to-play-content.ts`
  with the 4 games' title / intro / steps — one source, used by both the
  modal and the server-rendered section so the two never drift apart.
- [ ] Wire into `RouletteGame`, `WhosThatGame`, `SmashOrPassGame`:
  first-visit auto-open via its `rpp-*-seen` key + "? How to play" button.
  Leave `WordleGame` as is (it already has this).
- [ ] Add a server-rendered "How to play" + FAQ section to the Roulette,
  Who's That and Smash or Pass pages (like Wordle's FAQ section), and
  mention "how to play" in each page's `metadata.description`.
- [ ] Verify: `npm run build` passes; open each game in a fresh browser
  profile — modal appears once, "Got it" closes it and it does not reappear
  on reload; "? How to play" re-opens it; instructions are visible in the
  page HTML (view-source) for SEO.
- [ ] Repackage the zip only after the build + smoke check pass.
- [ ] Do NOT paste the original site's Roulette journey text into the
  replica unless choice B (full Roulette rebuild) is separately approved.

## Sources checked

- User message 2026-11-08T16:17:46Z (screenshot + pasted original Roulette
  instructions) — the request.
- `src/components/games/WordleGame.tsx` lines 142, 159, 292–295, 605–649
  (existing modal, first-visit key, "Got it — play!").
- `src/components/games/RouletteGame.tsx`, `WhosThatGame.tsx`,
  `SmashOrPassGame.tsx` — no how-to modal or button in any of them.
- `src/app/games/pokemon-wordle/page.tsx` — 9-question server-rendered FAQ;
  the other three game pages have no FAQ/how-to section.
- `src/components/games/game-utils.ts` + `data/pokemon-index.json` —
  game pool is default-form species only: 1,025 of 1,351 entries.
