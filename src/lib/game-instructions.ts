/**
 * How-to-play instructions for every game, in one place.
 *
 * The same data feeds two surfaces:
 *  - the HowToPlayModal that opens when a game page loads (client), and
 *  - the HowToPlaySection rendered into the page HTML (server), so search
 *    engines can read the instructions too.
 *
 * All text is original writing for this site. It describes what each game
 * on THIS site actually does — never the original site's wording.
 */

export interface InstructionSection {
  heading: string;
  text?: string;
  bullets?: string[];
}

export interface GameInstructions {
  /** Modal + section heading, e.g. "How to Play Pokémon Roulette". */
  title: string;
  intro: string;
  sections: InstructionSection[];
}

export type GameId =
  | "roulette"
  | "wordle"
  | "whos-that-pokemon"
  | "smash-or-pass"
  | "football-picker"
  | "cricket-picker"
  | "basketball-picker"
  | "ice-hockey-picker"
  | "school-girl"
  | "picture-puzzle"
  | "animal-pokemon";

export const GAME_INSTRUCTIONS: Record<GameId, GameInstructions> = {
  roulette: {
    title: "How to Play Pokémon Roulette",
    intro:
      "Pokémon Roulette is a whole Pokémon journey, decided one spin at a time. Pick a region and a trainer, let the wheel choose your starter, then spin your way through catches, items and battles — all the way to the Champion. Free, no sign-up, no betting.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Pick a region and a trainer, then spin for your starter. The wheel chooses one of the region's three starters.",
          "Between battles, spin for adventures: catch wild Pokémon, find items, evolve your team — or run into Team Rocket.",
          "After a few adventures, battle the region's gym leaders in order, then the Elite Four and the Champion. Win them all to become Champion.",
          "Your first adventure spin always finds a wild Pokémon, so you never face the first gym alone.",
        ],
      },
      {
        heading: "Battles and power",
        text: "A battle compares your team's power with the opponent's. Each team member's power is its base-stat total divided by 10 (rounded), plus its level — so stronger Pokémon, higher levels and evolutions all help. The wheel adds a little luck to every battle. Lose a gym, Elite Four or Champion battle with no Revives left and the run ends; losing to your rival costs nothing.",
      },
      {
        heading: "Items",
        bullets: [
          "Revive — retry a battle you just lost.",
          "Rare Candy — your lowest-level team member gains 5 levels.",
          "X Attack — your team power is 20% higher in the next battle.",
          "X Defense — the next opponent's power is 15% lower.",
          "Lucky Egg — your team gains double levels from the next 3 spins.",
        ],
      },
      {
        heading: "Daily Run",
        text: "Every day has one seeded run: the same region and the same wheels for everyone, because the wheels are built from the date. Play it from the Daily Run card and see how far you get.",
      },
      {
        heading: "Saving",
        text: "Your run is saved in your own browser, so you can close the page and pick up where you left off. Your statistics live in the Stats tab. Nothing is sent to a server.",
      },
    ],
  },

  wordle: {
    title: "How to Play Pokémon Wordle",
    intro:
      "Guess the mystery Pokémon in 8 tries. Every guess gives you clues about its types, generation, evolution stage, colour, height, weight and base-stat total — free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Guess the mystery Pokémon — you have 8 guesses.",
          "Type a name and pick it from the suggestions.",
          "After each guess, the grid tells you how close you were on eight clues: Type 1, Type 2, Generation, Evolution stage, Colour, Height, Weight and stat Total. A ✓ means an exact match, ≈ means close — a type in the answer's other slot, or a height, weight or total within 10% of the answer's — and ↑ or ↓ shows the answer is higher or lower.",
          "The Daily Challenge picks one Pokémon per day — everyone gets the same one. Free Play is unlimited and random.",
          "Stuck? A hint unlocks after your fourth guess, and the Give Up button appears after three guesses. Copy your result or the challenge link to send today's puzzle to a friend.",
        ],
      },
      {
        heading: "Daily Challenge vs Free Play",
        text: "The Daily Challenge picks one Pokémon per day at local midnight — everyone playing that day gets the same one. Free Play gives you a fresh random Pokémon as often as you like, and it never affects your daily stats.",
      },
      {
        heading: "Your stats",
        text: "Games played, wins, win rate and streaks are saved in your browser only, never sent to a server. Use the Stats tab to review them or reset them any time.",
      },
    ],
  },

  "whos-that-pokemon": {
    title: "How to Play Who's That Pokémon?",
    intro:
      "A mystery Pokémon appears as a black silhouette. Name it from its shape, its pixels or its cry — three tries per Pokémon, free with no sign-up.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Look at the silhouette — its shape, ears, tail and posture are your clues.",
          "Type its name (suggestions appear after two letters) and press Guess! You get 3 attempts per Pokémon. Stuck? “I don't know” reveals it.",
          "A correct guess scores a point and grows your streak. After each Pokémon, press Next for a new silhouette.",
          "Quick 10 is the default: ten Pokémon, one score. Timed 60s gives you one minute to name as many as you can, and Endless never stops.",
        ],
      },
      {
        heading: "Modes and settings",
        bullets: [
          "Settings lets you pick the difficulty (Normal shows a clean silhouette, Hard shows a pixelated one), play just one generation, or pick from names instead of typing.",
          "Play Cry plays the mystery Pokémon's cry — a second clue when the shape alone isn't enough.",
          "The timer next to the progress dots shows how long the current round has taken; in Timed 60s it counts down from 60 seconds.",
        ],
      },
      {
        heading: "Scoring and streaks",
        text: "Your score shows correct guesses out of rounds played, and your best streak, accuracy and fastest guesses are saved in your browser, so you can try to beat them next time. Finish a Quick 10 run to challenge a friend with the exact same ten Pokémon.",
      },
      {
        heading: "Tips",
        bullets: [
          "Start with the outline — a round body, a long tail or pointed ears narrows it down fast.",
          "If two names look similar, think about which generation the silhouette belongs to.",
          "In Hard mode, squint at the pixels: the shape is still the same, just chunkier.",
        ],
      },
    ],
  },

  "smash-or-pass": {
    title: "How to Play Smash or Pass",
    intro:
      "Smash or Pass is a light-hearted Pokémon popularity vote. A random Pokémon appears — smash it if you like it, pass it if you don't. Free, no sign-up, just for fun.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "A random Pokémon appears with its sprite, Pokédex number, types and category.",
          "Press Smash if you like it, or Pass if you don't. Skip moves on without voting.",
          "After you vote, see the smash/pass split for that Pokémon, then press Next Pokémon.",
        ],
      },
      {
        heading: "Leaderboards",
        text: "The Most smashed and Most passed boards below are built from the votes on your own device — the top 5 in each. Vote more and your boards fill up.",
      },
      {
        heading: "Are my votes shared?",
        text: "No. Votes are stored only in your browser's local storage and are never sent to a server, so nobody else sees them.",
      },
    ],
  },

  "football-picker": {
    title: "How to Play Football Pokémon Picker",
    intro:
      "A football star is hiding in the grid — 180 boxes, 351 cartoon football Pokémon. Find three of your target player in the same row or column to clear the level. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target player is shown at the top, with their name and cartoon. That is who you are looking for.",
          "Click a box to reveal the football Pokémon hiding inside. Every box you open stays open.",
          "You win the level when three of your target player are revealed in the same row or the same column. Other players don't count, even if three of them line up.",
          "Scan the grid like a word search, row by row — level 1 hides its matches near the top, so you will usually find one after about a dozen clicks.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "Level 1 is an easy win, with three matches to find and plenty of copies of your target on the board. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Every level is harder than the last — if a board beats you, press “New board” for a fresh layout at the same level and try again.",
      },
      {
        heading: "Your level is saved",
        text: "When you clear a level, your new level is saved in your browser permanently — come back any time, even weeks later, and you pick up where you left off. It only disappears if you clear your browser data. No account is needed and nothing is sent to a server.",
      },
      {
        heading: "Who are the 351 players?",
        text: "351 footballers from every era — all-time legends and today's stars — each turned into a cartoon Pokémon in their team kit. A few slots use an original generic character instead of a likeness, where the player's image could not be made.",
      },
    ],
  },

  "cricket-picker": {
    title: "How to Play Cricket Pokémon Picker",
    intro:
      "A cricket star is hiding in the grid — 180 boxes, 351 cartoon cricket Pokémon. Find three of your target player in the same row or column to clear the level. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target player is shown at the top, with their name and cartoon. That is who you are looking for.",
          "Click a box to reveal the cricket Pokémon hiding inside. Every box you open stays open.",
          "You win the level when three of your target player are revealed in the same row or the same column. Other players don't count, even if three of them line up.",
          "Scan the grid like a word search, row by row — level 1 hides its matches near the top, so you will usually find one after about a dozen clicks.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "Level 1 is an easy win, with three matches to find and plenty of copies of your target on the board. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Every level is harder than the last — if a board beats you, press “New board” for a fresh layout at the same level and try again.",
      },
      {
        heading: "Your level is saved",
        text: "When you clear a level, your new level is saved in your browser permanently — come back any time, even weeks later, and you pick up where you left off. It only disappears if you clear your browser data. No account is needed and nothing is sent to a server.",
      },
      {
        heading: "Who are the 351 players?",
        text: "351 cricketers from every era — all-time legends and today's stars — each turned into a cartoon Pokémon in their team kit, bat or ball in hand. A few slots use an original generic character instead of a likeness, where the player's image could not be made.",
      },
    ],
  },

  "basketball-picker": {
    title: "How to Play Basketball Pokémon Picker",
    intro:
      "A basketball star is hiding in the grid — 180 boxes, 351 cartoon basketball Pokémon. Find three of your target player in the same row or column to clear the level. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target player is shown at the top, with their name and cartoon. That is who you are looking for.",
          "Click a box to reveal the basketball Pokémon hiding inside. Every box you open stays open.",
          "You win the level when three of your target player are revealed in the same row or the same column. Other players don't count, even if three of them line up.",
          "Scan the grid like a word search, row by row — level 1 hides its matches near the top, so you will usually find one after about a dozen clicks.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "Level 1 is an easy win, with three matches to find and plenty of copies of your target on the board. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Every level is harder than the last — if a board beats you, press “New board” for a fresh layout at the same level and try again.",
      },
      {
        heading: "Your level is saved",
        text: "When you clear a level, your new level is saved in your browser permanently — come back any time, even weeks later, and you pick up where you left off. It only disappears if you clear your browser data. No account is needed and nothing is sent to a server.",
      },
      {
        heading: "Who are the 351 players?",
        text: "351 basketball players from every era — all-time legends and today's stars — each turned into a cartoon Pokémon in their team jersey, ball in hand. A few slots use an original generic character instead of a likeness, where the player's image could not be made.",
      },
    ],
  },

  "ice-hockey-picker": {
    title: "How to Play Ice Hockey Pokémon Picker",
    intro:
      "An ice hockey star is hiding in the grid — 180 boxes, 351 cartoon ice hockey Pokémon. Find three of your target player in the same row or column to clear the level. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target player is shown at the top, with their name and cartoon. That is who you are looking for.",
          "Click a box to reveal the ice hockey Pokémon hiding inside. Every box you open stays open.",
          "You win the level when three of your target player are revealed in the same row or the same column. Other players don't count, even if three of them line up.",
          "Scan the grid like a word search, row by row — level 1 hides its matches near the top, so you will usually find one after about a dozen clicks.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "Level 1 is an easy win, with three matches to find and plenty of copies of your target on the board. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Every level is harder than the last — if a board beats you, press “New board” for a fresh layout at the same level and try again.",
      },
      {
        heading: "Your level is saved",
        text: "When you clear a level, your new level is saved in your browser permanently — come back any time, even weeks later, and you pick up where you left off. It only disappears if you clear your browser data. No account is needed and nothing is sent to a server.",
      },
      {
        heading: "Who are the 351 players?",
        text: "351 ice hockey players from every era — all-time legends and today's stars — each turned into a cartoon Pokémon in their team jersey, stick in hand. A few slots use an original generic character instead of a likeness, where the player's image could not be made.",
      },
    ],
  },

  "school-girl": {
    title: "How to Play the School Girl Matching Game",
    intro:
      "In this character matching game, a cute school girl is hiding in the grid — 180 boxes, 351 chibi school girls. Find three of your target girl in the same row or column to win the level. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target girl is shown at the top, with her name and picture. That is who you are looking for.",
          "Tap a box to see the school girl hiding inside. Every box you open stays open.",
          "You win the level when three of your target girl are shown in the same row or the same column. Other girls don't count, even if three of them line up.",
          "Look at the grid like a word search, row by row — level 1 hides its matches near the top, so you will usually find one after about a dozen taps.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "Level 1 is an easy win, with three matches to find and lots of copies of your target on the board. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Every level is harder than the last — if a board beats you, tap “New board” for a fresh board at the same level and try again.",
      },
      {
        heading: "Your level is saved",
        text: "When you win a level, your new level is saved in your browser forever — come back any time, even weeks later, and you start where you left off. It only goes away if you clear your browser data. No account is needed and nothing is sent to a server.",
      },
      {
        heading: "Who are the 351 school girls?",
        text: "351 cute chibi school girls made just for this game — 151 in school uniforms, 100 fairies with wings, and 100 twin-tails girls with crowns. Every girl has her own dress, hair and style. They are all made-up characters, not real people.",
      },
    ],
  },

  "picture-puzzle": {
    title: "How to Play Pokémon Picture Puzzle",
    intro:
      "A random Pokémon picture is cut into 9, 16 or 36 pieces. Look at the picture at the top, then put the pieces back together on the board before the 90 seconds run out. Finish a picture to climb to the next level, where a new Pokémon is waiting. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target picture is shown at the top, with the Pokémon's name. That is the picture you are building.",
          "Tap a piece in the tray to pick it up, then tap an empty board slot to place it there.",
          "A piece in its right place locks in with a green ring and a happy chime. A piece in the wrong place stays put but can be tapped to send it back to the tray — try it somewhere else.",
          "Finish the whole picture before the 90-second timer runs out to win.",
          "Finish a picture to move up a level — every new level brings a brand-new Pokémon. Your level is saved in your browser, so you can carry on later where you left off.",
        ],
      },
      {
        heading: "Easy, Medium or Hard?",
        text: "Easy cuts the picture into 9 pieces (3 by 3), Medium into 16 pieces (4 by 4), and Hard into 36 pieces (6 by 6). Switching difficulty starts a brand-new puzzle with a different Pokémon.",
      },
      {
        heading: "Hints, Preview and sounds",
        bullets: [
          "Hint shows you where a piece belongs — pick a piece first, or let the game choose one for you. You get 3 hints per puzzle.",
          "Preview shows the full picture big, any time you want a second look. The timer keeps running while you peek!",
          "Every move counts, and your time is shown when you win. The Pieces card at the top shows how many pieces are locked in place out of the total, and your best time for each difficulty is saved in your browser.",
          "The speaker button turns the little chimes and buzzes on or off.",
        ],
      },
      {
        heading: "New puzzles",
        text: "Press “Shuffle” any time for a fresh random Pokémon — your level stays the same. After a win, “Next Level” takes you up a level with a brand-new Pokémon, and “Replay Level” reshuffles the same Pokémon. After a time-out, “Try Again” reshuffles the same Pokémon, and “New Pokémon” deals a different one.",
      },
    ],
  },

  "animal-pokemon": {
    title: "How to Play Animal Pokémon Game",
    intro:
      "A cute animal picture is cut into 9, 16 or 36 pieces. Look at the animal at the top, then put the pieces back together on the board before the 90 seconds run out. Finish a picture to climb to the next level, where a brand-new animal is waiting — and the puzzle gets harder every few levels. Free, no sign-up, no downloads.",
    sections: [
      {
        heading: "How to play",
        bullets: [
          "Your target animal is shown at the top, with its name. That is the picture you are building.",
          "Tap a piece in the tray to pick it up, then tap an empty board slot to place it there.",
          "A piece in its right place locks in with a green ring and a happy chime. A piece in the wrong place stays put but can be tapped to send it back to the tray — try it somewhere else.",
          "Finish the whole picture before the 90-second timer runs out to win.",
          "Finish a picture to move up a level — every new level brings a brand-new animal, and your win streak grows. Your level is saved in your browser, so you can carry on later where you left off.",
        ],
      },
      {
        heading: "Levels and difficulty",
        text: "The puzzle grows with you: Levels 1–2 cut the picture into 9 pieces (3 by 3), Levels 3–4 into 16 pieces (4 by 4), and from Level 5 the picture is cut into 36 pieces (6 by 6). You never pick a difficulty — climbing levels makes the puzzle harder on its own.",
      },
      {
        heading: "A new animal every level",
        text: "The game walks through 100 cute animals in a shuffled order and never shows the same animal twice until you have seen them all — then it shuffles again for a fresh round through the whole set. Press “Shuffle” any time for the next animal in the order; your level stays the same.",
      },
      {
        heading: "Why do the colors change?",
        text: "Every level gives the picture a fresh set of colors, so even an animal you have met before looks brand new. The pieces always match the target picture, so just follow the colors you see.",
      },
      {
        heading: "Hints, Preview and sounds",
        bullets: [
          "Hint shows you where a piece belongs — pick a piece first, or let the game choose one for you. You get 3 hints per puzzle.",
          "Preview shows the full picture big, any time you want a second look. The timer keeps running while you peek!",
          "Every move counts, and your time is shown when you win. The Pieces card at the top shows how many pieces are locked in place out of the total, and your best time for each difficulty is saved in your browser.",
          "The speaker button turns the little chimes and buzzes on or off.",
        ],
      },
      {
        heading: "New puzzles",
        text: "After a win, “Next Level” takes you up a level with a brand-new animal, and “Replay Level” reshuffles the same animal. After a time-out, “Try Again” reshuffles the same animal, and “New Animal” deals the next one in the order. If the timer runs out, your streak resets — win again to start a new one.",
      },
    ],
  },
};
