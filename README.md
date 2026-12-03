# FOLDLINE — Broadsheet Paper-Folding Word Game

**FOLDLINE** is a tactile, offline desktop browser word game set on a sunlit 1920s letterpress and bookbinder's desk. Built with zero external dependencies and vanilla HTML5 Canvas, CSS, ES modules, and procedural Web Audio.

## The Core Mechanic: One Strip, One Fold, Two Words

Each round lays a crisp **7-to-10-letter English broadsheet paper strip** across the cutting mat with numbered vertical **fold creases** between every letter.

- **Pick any two creases** to fold the middle letters downward into a **2.5D V-pleat**, pinching the outer left and right wings flush together on top.
- **Standard Stamp (`×1`):** Whenever the joined outer letters form a real `3+` letter English word, you can stamp the fold for the sum of its woodblock letter weights.
- **Twin-Seam Stamp (`×3` + Streak Multiplier):** Whenever the **tucked-underneath pleat ALSO forms a real `3+` letter English word** (for example, folding `[PET]` beneath `C·A·R | P·E·T | E·D` stamps **`CARED`** on top and **`PET`** in the tucked seam; `B·A·R | G·A·I·N | S` stamps **`BARS` + `GAIN`**; `F·O·R | A·G·E | D` stamps **`FORD` + `AGE`**), you trigger a **Twin-Seam ×3 Bonus** and grow your Press Streak up to `×3.0`!

## Scoring Formula

```text
STAMP POINTS = TOP WORD LETTER SUM × SEAM BONUS (×1 or ×3) × STREAK TIER (×1.0, ×2.0, ×3.0)
```

- **Woodblock Letter Weights:** `A E I O U = 8` · `D L N S T = 10` · `B C F G H M P R = 12` · `K V W Y = 16` · `J Q X Z = 20`
- **Curated Lexicon & Verified Strips:** Ships an embedded lexicon of **6,159 curated everyday English words** and **136 pre-verified Twin-Seam strips** across a focused **10-Strip Morning Edition** and **Daily Seed** toggle.

## Controls

- **Mouse:** Click two numbered creases, or drag directly from one crease to another to preview the live fold.
- **Keyboard:**
  - `1–9` or `← / →` — Select or move across numbered creases
  - `Enter` / `Space` — Stamp the current valid fold (or advance to the next strip)
  - `Backspace` / `Esc` — Unfold / clear active creases
  - `H` — Request a gentle Pressman's Seam Hint
  - `Tab` — Toggle the **Pressman's Lexicon & Twin-Seam Almanac**
  - `M` — Toggle procedural Web Audio sound effects
  - `R` — Instant restart for a fresh 10-strip edition

## Run Locally

Requires Node 22+ (no `npm install`, no build step, 100% offline):

```sh
node serve.ts
```

Then open `http://127.0.0.1:8080` in Chrome or any modern desktop browser.

## License

MIT — see [LICENSE](./LICENSE).
