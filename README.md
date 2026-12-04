# FOLDLINE — Broadsheet Paper-Folding Word Game

**FOLDLINE** is a tactile, offline desktop browser word game set on a sunlit 1920s letterpress and bookbinder's desk. Built with zero external dependencies and vanilla HTML5 Canvas, CSS, ES modules, and procedural Web Audio.

## The Core Mechanic: One Strip, One Fold, Two Words

Each round lays a crisp **7-to-10-letter English broadsheet paper strip** across the cutting mat with numbered vertical **fold creases** between every letter.

- **Pick any two creases** to fold the middle letters downward into a **2.5D V-pleat**, pinching the outer left and right wings flush together on top.
- **Outer Fold (`×1`):** Whenever the joined outer letters spell a real `3+` letter English word, stamp the fold for the sum of its woodblock letter weights.
- **Twin-Fold (`×3`):** Tuck a real **3-letter** English word underneath (`C·A·R | P·E·T | E·D` → **`CARED` + `PET`**) for a `×3` bonus and streak growth!
- **Grand Tuck (`×4`):** Tuck a real **4+ letter** English word underneath (`B·A·R | G·A·I·N | S` → **`BARS` + `GAIN`**, `C·H·E·C·K | M·A·T·E | S` → **`CHECKS` + `MATE`**) for a `×4` bonus!

## Scoring & Campaign

```text
STAMP POINTS = TOP WORD LETTER SUM × FOLD TIER (×1, ×3, or ×4) × STREAK TIER (×1, ×2, or ×3)
```

- **Woodblock Letter Weights:** `A E I O U = 8` · `D L N S T = 10` · `B C F G H M P R = 12` · `K V W Y = 16` · `J Q X Z = 20`
- **Wax Press Seals:** Each 10-strip volume gives `3` Wax Seals (`●●●`); testing a non-word costs `1` seal and explains how to adjust your crease.
- **12 Named Volumes & Daily Seed:** Ships an embedded lexicon of **5,618 curated everyday English words** and **136 pre-verified strips** across **12 Broadsheet Volumes** plus a **Daily Seed** toggle.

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
